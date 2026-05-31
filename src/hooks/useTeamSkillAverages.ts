import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

interface TeamCategoryAvg {
  name: string
  categoryScores: { category: string; avg: number }[]
}

async function fetchTeamSkillAverages(): Promise<TeamCategoryAvg[]> {
  const [empRes, catRes, skillRes, assessRes] = await Promise.all([
    supabase.from('employees').select('id, team').eq('is_active', true),
    supabase.from('skill_sets').select('id, name').order('sort_order'),
    supabase.from('skills').select('id, skill_set_id'),
    supabase.from('assessments').select('employee_id, skill_id, level'),
  ])

  const employees = empRes.data ?? []
  const categories = catRes.data ?? []
  const skills = skillRes.data ?? []
  const assessments = assessRes.data ?? []

  // Map skill_id -> skill_set_id
  const skillToCat = new Map(skills.map(s => [s.id, s.skill_set_id]))

  // Map employee_id -> team
  const empTeam = new Map(employees.map(e => [e.id, e.team ?? 'No Team']))

  // Group: team -> skill_set_id -> levels[]
  const teamCatLevels = new Map<string, Map<string, number[]>>()
  for (const a of assessments) {
    const team = empTeam.get(a.employee_id)
    if (!team) continue
    const catId = skillToCat.get(a.skill_id)
    if (!catId) continue
    if (!teamCatLevels.has(team)) teamCatLevels.set(team, new Map())
    const catMap = teamCatLevels.get(team)!
    if (!catMap.has(catId)) catMap.set(catId, [])
    catMap.get(catId)!.push(a.level)
  }

  const catNameMap = new Map(categories.map(c => [c.id, c.name]))

  return Array.from(teamCatLevels.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, catMap]) => ({
      name,
      categoryScores: categories.map(cat => ({
        category: catNameMap.get(cat.id) ?? cat.id,
        avg: catMap.has(cat.id)
          ? catMap.get(cat.id)!.reduce((s, v) => s + v, 0) / catMap.get(cat.id)!.length
          : 0,
      })),
    }))
}

export function useTeamSkillAverages() {
  return useQuery({ queryKey: ['team_skill_averages'], queryFn: fetchTeamSkillAverages })
}
