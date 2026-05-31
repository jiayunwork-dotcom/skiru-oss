import { useMutation } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
interface GenerateRoleResult {
  description: string
  requirements: { skill_name: string; skill_id: string | null; priority: string }[]
}

async function generateRole(roleName: string): Promise<GenerateRoleResult> {
  const { data, error } = await supabase.functions.invoke('generate-role', {
    body: { roleName },
  })
  if (error) throw error
  return data as GenerateRoleResult
}

export function useGenerateRole() {
  return useMutation({ mutationFn: generateRole })
}
