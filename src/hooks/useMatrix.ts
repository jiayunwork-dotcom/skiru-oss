import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { MatrixData, ProficiencyLevel } from '../lib/types'

async function fetchMatrix(teamFilter: string | null): Promise<MatrixData> {
  let empQuery = supabase.from('employees').select('*').eq('is_active', true).order('full_name')
  if (teamFilter) empQuery = empQuery.eq('team', teamFilter)

  const [empRes, skillRes] = await Promise.all([
    empQuery,
    supabase
      .from('skills')
      .select('*, skill_sets(name)')
      .order('sort_order'),
  ])
  if (empRes.error) throw empRes.error
  if (skillRes.error) throw skillRes.error

  const employees = empRes.data ?? []
  const rawSkills = skillRes.data ?? []
  const skills = rawSkills.map(s => ({
    ...s,
    skill_set_name: (s.skill_sets as Record<string, string> | null)?.name ?? '',
  }))

  const employeeIds = employees.map(e => e.id)
  const { data: assessments, error: assessError } = await supabase
    .from('assessments')
    .select('employee_id, skill_id, level')
    .in('employee_id', employeeIds.length ? employeeIds : ['none'])
  if (assessError) throw assessError

  const matrixEmployees = employees.map(emp => ({
    ...emp,
    assessments: Object.fromEntries(
      (assessments ?? [])
        .filter(a => a.employee_id === emp.id)
        .map(a => [a.skill_id, a.level as ProficiencyLevel])
    ),
  }))

  const teamAverage: Record<string, number> = {}
  for (const skill of skills) {
    const levels = matrixEmployees.map(emp => emp.assessments[skill.id] ?? 0)
    teamAverage[skill.id] = levels.length
      ? levels.reduce((s, l) => s + l, 0) / levels.length
      : 0
  }

  return { employees: matrixEmployees, skills, teamAverage }
}

export function useMatrix(teamFilter: string | null = null) {
  return useQuery({
    queryKey: ['matrix', teamFilter],
    queryFn: () => fetchMatrix(teamFilter),
  })
}
