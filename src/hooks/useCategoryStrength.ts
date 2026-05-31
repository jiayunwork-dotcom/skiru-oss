import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { SkillSetStrength } from '../lib/types'

async function fetchSkillSetStrength(): Promise<SkillSetStrength[]> {
  // Get current user's org_id for filtering (views don't have RLS)
  const { data: profile } = await supabase.from('profiles').select('org_id').single()
  if (!profile?.org_id) return []

  const { data, error } = await supabase
    .from('skill_set_strength')
    .select('*')
    .eq('org_id', profile.org_id)
    .order('strength_pct', { ascending: false })
  if (error) throw error
  return (data ?? []).map(row => ({ ...row, strength_pct: Math.round(row.strength_pct) }))
}

export function useSkillSetStrength() {
  return useQuery({ queryKey: ['skill_set_strength'], queryFn: fetchSkillSetStrength })
}

export { useSkillSetStrength as useCategoryStrength }
