import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { GapAnalysisRow } from '../lib/types'

async function fetchGapAnalysis(): Promise<GapAnalysisRow[]> {
  const { data: profile } = await supabase.from('profiles').select('org_id').single()
  if (!profile?.org_id) return []

  const { data, error } = await supabase
    .from('gap_analysis')
    .select('*')
    .eq('org_id', profile.org_id)
    .order('priority')
  if (error) throw error
  return data ?? []
}

export function useGapAnalysis() {
  return useQuery({ queryKey: ['gap_analysis'], queryFn: fetchGapAnalysis })
}
