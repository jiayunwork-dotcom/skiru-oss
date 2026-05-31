import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

export function useLeaveOrg() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (orgId: string) => {
      const { error } = await supabase.rpc('leave_organization', { p_org_id: orgId })
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries(),
  })
}

export function useRemoveMember() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ orgId, userId }: { orgId: string; userId: string }) => {
      const { error } = await supabase.rpc('remove_org_member', { p_org_id: orgId, p_user_id: userId })
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries(),
  })
}
