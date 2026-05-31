import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { OrgMembership } from '../lib/types'

async function fetchMemberships(): Promise<OrgMembership[]> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data, error } = await supabase
    .from('org_memberships')
    .select('*, organization:organizations(id, name, slug, logo_url)')
    .eq('user_id', user.id)
    .order('created_at')

  if (error) throw error
  return (data ?? []).map(m => ({
    ...m,
    organization: (m.organization as OrgMembership['organization']) ?? undefined,
  }))
}

export function useOrgMemberships() {
  return useQuery({ queryKey: ['org-memberships'], queryFn: fetchMemberships })
}
