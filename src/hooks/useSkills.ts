import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Skill } from '../lib/types'

async function fetchSkills(): Promise<(Skill & { skill_set_name: string })[]> {
  const { data, error } = await supabase
    .from('skills')
    .select('*, skill_sets(name)')
    .order('sort_order')
  if (error) throw error
  return (data ?? []).map(s => ({
    ...s,
    skill_set_name: (s.skill_sets as Record<string, string> | null)?.name ?? '',
  }))
}

export function useSkills() {
  return useQuery({ queryKey: ['skills'], queryFn: fetchSkills })
}
