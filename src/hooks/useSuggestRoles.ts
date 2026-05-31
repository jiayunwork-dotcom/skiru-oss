import { useMutation } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

interface SuggestedRole {
  name: string
  description: string
}

interface SuggestRolesResult {
  roles: SuggestedRole[]
}

async function suggestRoles(): Promise<SuggestRolesResult> {
  const { data, error } = await supabase.functions.invoke('suggest-roles')
  if (error) throw error
  return data as SuggestRolesResult
}

export function useSuggestRoles() {
  return useMutation({ mutationFn: suggestRoles })
}
