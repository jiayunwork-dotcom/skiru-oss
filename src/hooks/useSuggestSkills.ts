import { useMutation } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

interface SuggestSkillsResult {
  skills: string[]
}

async function suggestSkills(input: { skillSetId: string; skillSetName: string }): Promise<SuggestSkillsResult> {
  const { data, error } = await supabase.functions.invoke('suggest-skills', {
    body: input,
  })
  if (error) throw error
  return data as SuggestSkillsResult
}

export function useSuggestSkills() {
  return useMutation({ mutationFn: suggestSkills })
}
