import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { OrgInvite } from '../lib/types'

async function fetchInvites(): Promise<OrgInvite[]> {
  const { data, error } = await supabase
    .from('org_invites')
    .select('*')
    .is('accepted_at', null)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export function useOrgInvites() {
  return useQuery({ queryKey: ['org-invites'], queryFn: fetchInvites })
}

export function useCreateInvite() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ role }: { role: 'admin' | 'member' }) => {
      const { data: { user } } = await supabase.auth.getUser()
      const orgRes = await supabase.from('organizations').select('id').single()
      if (!orgRes.data) throw new Error('No organization found')

      const { data, error } = await supabase
        .from('org_invites')
        .insert({ org_id: orgRes.data.id, role, invited_by: user?.id })
        .select('id')
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['org-invites'] }),
  })
}

export function useOrgMembers() {
  return useQuery({
    queryKey: ['org-members'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('org_memberships')
        .select('*, employee:employees(id, full_name, email, avatar_color, role)')
        .eq('org_id', (await supabase.from('organizations').select('id').single()).data!.id)
        .order('created_at')

      if (error) throw error
      return data ?? []
    },
  })
}
