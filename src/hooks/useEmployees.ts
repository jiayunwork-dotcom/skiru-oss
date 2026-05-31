import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { EmployeeWithCoverage } from '../lib/types'

async function fetchEmployees(): Promise<EmployeeWithCoverage[]> {
  const { data: employees, error: empError } = await supabase
    .from('employees')
    .select('*')
    .eq('is_active', true)
    .order('full_name')
  if (empError) throw empError

  const { data: coverage, error: covError } = await supabase
    .from('employee_coverage')
    .select('employee_id, coverage_pct')
  if (covError) throw covError

  // Fetch all role skill sets (with skills) and assessments for role fit calculation
  const { data: roleSkillSets } = await supabase
    .from('role_skill_sets')
    .select('role_id, skill_set_id, skill_sets(id, skills(id))')
  const { data: assessments } = await supabase
    .from('assessments')
    .select('employee_id, skill_id, level')

  const coverageMap = new Map(coverage?.map(c => [c.employee_id, c.coverage_pct]) ?? [])

  // Build map: role_id → all skill IDs across that role's skill sets
  const skillIdsByRole = new Map<string, string[]>()
  for (const rss of roleSkillSets ?? []) {
    const skillSet = rss.skill_sets as unknown as { id: string; skills: { id: string }[] } | null
    const skillIds = skillSet?.skills?.map(s => s.id) ?? []
    const arr = skillIdsByRole.get(rss.role_id) ?? []
    arr.push(...skillIds)
    skillIdsByRole.set(rss.role_id, arr)
  }

  // Group assessments by employee_id → set of assessed skill IDs
  const assessedByEmp = new Map<string, Set<string>>()
  for (const a of assessments ?? []) {
    if (!assessedByEmp.has(a.employee_id)) assessedByEmp.set(a.employee_id, new Set())
    assessedByEmp.get(a.employee_id)!.add(a.skill_id)
  }

  return (employees ?? []).map(emp => {
    let roleFitPct: number | null = null
    if (emp.role_id) {
      const skillIds = skillIdsByRole.get(emp.role_id)
      if (skillIds && skillIds.length > 0) {
        const empAssessed = assessedByEmp.get(emp.id) ?? new Set()
        const assessed = skillIds.filter(sid => empAssessed.has(sid)).length
        roleFitPct = Math.round((assessed / skillIds.length) * 100)
      }
    }
    return {
      ...emp,
      coverage_pct: Math.round(coverageMap.get(emp.id) ?? 0),
      role_fit_pct: roleFitPct,
    }
  })
}

export function useEmployees() {
  return useQuery({ queryKey: ['employees'], queryFn: fetchEmployees })
}
