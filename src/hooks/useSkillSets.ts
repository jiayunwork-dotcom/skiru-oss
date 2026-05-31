import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { SkillSet } from '../lib/types'

async function fetchSkillSets(): Promise<SkillSet[]> {
  const { data, error } = await supabase
    .from('skill_sets')
    .select('*')
    .order('sort_order')
  if (error) throw error
  return (data ?? []) as SkillSet[]
}

export function useSkillSets() {
  return useQuery({ queryKey: ['skillSets'], queryFn: fetchSkillSets })
}
