import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '../lib/supabase'
import { sanitizeError } from '../lib/errors'
import type { Organization } from '../lib/types'

async function fetchCurrentOrg(): Promise<Organization | null> {
  const { data, error } = await supabase
    .from('organizations')
    .select('*')
    .single()

  if (error) return null
  return data
}

export function useCurrentOrg() {
  return useQuery({ queryKey: ['current-org'], queryFn: fetchCurrentOrg })
}

export function useUpdateOrgSettings() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (settings: Record<string, unknown>) => {
      const { data: org } = await supabase.from('organizations').select('id, settings').single()
      if (!org) throw new Error('No org found')
      const merged = { ...(org.settings as Record<string, unknown> ?? {}), ...settings }
      const { error } = await supabase.from('organizations').update({ settings: merged }).eq('id', org.id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['current-org'] })
      toast.success('Settings saved')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to save settings.')),
  })
}
