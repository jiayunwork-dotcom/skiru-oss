import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { SkillSetWithSkills, Employee, ProficiencyLevel, RoleWithSkillSets } from '../lib/types'

export interface RoleGap {
  skill_set_id: string
  skill_set_name: string
  total_skills: number
  assessed_skills: number
  coverage_pct: number
  priority: string
}

async function fetchEmployee(id: string): Promise<{
  employee: Employee
  skillSets: SkillSetWithSkills[]
  coveragePct: number
  role: RoleWithSkillSets | null
  roleGaps: RoleGap[]
  hasManagerAssessments: boolean
  hasAllManagerAssessments: boolean
  hasUnpublishedManagerAssessments: boolean
  hasPeerAssessments: boolean
  isSubordinate: boolean
}> {
  // Get current user's employee_id first (needed for subordinate check)
  const { data: { session } } = await supabase.auth.getSession()
  const profileRes = session?.user
    ? await supabase.from('profiles').select('employee_id').eq('id', session.user.id).single()
    : null
  const authEmployeeId = profileRes?.data?.employee_id ?? null

  const [empRes, skillSetRes, assessRes, covRes, logRes, subordinatesRes] = await Promise.all([
    supabase.from('employees').select('*').eq('id', id).single(),
    supabase.from('skill_sets').select('*, skills(*)').order('sort_order'),
    supabase.from('assessments').select('*').eq('employee_id', id),
    supabase.from('employee_coverage').select('coverage_pct').eq('employee_id', id).single(),
    supabase.from('activity_log').select('skill_id, action, old_level, new_level')
      .eq('employee_id', id)
      .order('created_at', { ascending: false })
      .limit(100),
    authEmployeeId
      ? supabase.rpc('get_all_subordinates', { mgr_id: authEmployeeId })
      : Promise.resolve({ data: [] }),
  ])
  if (empRes.error) throw empRes.error

  // Split assessments by type
  const selfAssessMap = new Map<string, ProficiencyLevel>()
  const managerAssessMap = new Map<string, ProficiencyLevel>()
  const managerPublishedMap = new Map<string, ProficiencyLevel>()
  const peerAssessMap = new Map<string, ProficiencyLevel>()
  let hasUnpublishedManagerAssessments = false
  for (const a of assessRes.data ?? []) {
    if (a.assessment_type === 'manager') {
      managerAssessMap.set(a.skill_id, a.level as ProficiencyLevel)
      if (a.is_published) {
        managerPublishedMap.set(a.skill_id, a.level as ProficiencyLevel)
      } else {
        hasUnpublishedManagerAssessments = true
      }
    } else if (a.assessment_type === 'peer') {
      peerAssessMap.set(a.skill_id, a.level as ProficiencyLevel)
    } else {
      selfAssessMap.set(a.skill_id, a.level as ProficiencyLevel)
    }
  }
  // For backwards compat, assessMap uses self first, then manager
  const assessMap = new Map<string, ProficiencyLevel>()
  for (const [k, v] of selfAssessMap) assessMap.set(k, v)
  for (const [k, v] of managerAssessMap) { if (!assessMap.has(k)) assessMap.set(k, v) }

  // Build trend map from activity log (most recent action per skill)
  const trendMap = new Map<string, 'up' | 'down' | 'new'>()
  for (const log of logRes.data ?? []) {
    if (!log.skill_id || trendMap.has(log.skill_id)) continue
    if (log.action === 'new_skill') trendMap.set(log.skill_id, 'new')
    else if (log.action === 'level_up') trendMap.set(log.skill_id, 'up')
    else if (log.old_level != null && log.new_level != null && log.new_level < log.old_level)
      trendMap.set(log.skill_id, 'down')
  }

  const hasManagerAssessments = managerPublishedMap.size > 0
  const hasPeerAssessments = peerAssessMap.size > 0
  const hasAllManagerAssessments = managerAssessMap.size > 0

  const skillSets: SkillSetWithSkills[] = (skillSetRes.data ?? []).map(set => {
    const skills = ((set.skills as Record<string, unknown>[]) ?? []).map(s => {
      const skillId = s.id as string
      return {
        ...s,
        level: (selfAssessMap.get(skillId) ?? 0) as ProficiencyLevel,
        manager_level: managerPublishedMap.has(skillId) ? managerPublishedMap.get(skillId)! : undefined,
        manager_level_all: managerAssessMap.has(skillId) ? managerAssessMap.get(skillId)! : undefined,
        peer_level: peerAssessMap.has(skillId) ? peerAssessMap.get(skillId)! : undefined,
        trend: trendMap.get(skillId) ?? null,
      }
    })

    const avg_level = skills.length
      ? skills.reduce((sum, s) => sum + (s.level as number), 0) / skills.length
      : 0
    return { ...set, skills, avg_level }
  })

  // Fetch role with skill_sets if employee has a role_id
  let role: RoleWithSkillSets | null = null
  let roleGaps: RoleGap[] = []

  if (empRes.data.role_id) {
    const { data: roleData } = await supabase
      .from('roles')
      .select('*, skill_sets:role_skill_sets(*, skill_set:skill_sets(*, skills(*)))')
      .eq('id', empRes.data.role_id)
      .single()

    if (roleData) {
      role = roleData as RoleWithSkillSets

      // For each required skill set, calculate coverage based on employee assessments
      roleGaps = (roleData.skill_sets ?? []).map((rss: {
        skill_set_id: string
        priority: string
        skill_set: { name: string; skills: { id: string }[] }
      }) => {
        const skillSetSkills = rss.skill_set?.skills ?? []
        const total_skills = skillSetSkills.length
        const assessed_skills = skillSetSkills.filter(s => assessMap.has(s.id)).length
        const coverage_pct = total_skills > 0 ? Math.round((assessed_skills / total_skills) * 100) : 0
        return {
          skill_set_id: rss.skill_set_id,
          skill_set_name: rss.skill_set?.name ?? '',
          total_skills,
          assessed_skills,
          coverage_pct,
          priority: rss.priority,
        }
      })
    }
  }

  // Check if the viewed employee is a (transitive) subordinate of the current user
  const subordinateIds: string[] = (subordinatesRes.data as string[] | null) ?? []
  const isSubordinate = subordinateIds.includes(id)

  return {
    employee: empRes.data,
    skillSets,
    coveragePct: Math.round(covRes.data?.coverage_pct ?? 0),
    role,
    roleGaps,
    hasManagerAssessments,
    hasAllManagerAssessments,
    hasUnpublishedManagerAssessments,
    hasPeerAssessments,
    isSubordinate,
  }
}

export function useEmployee(id: string) {
  return useQuery({ queryKey: ['employee', id], queryFn: () => fetchEmployee(id) })
}
