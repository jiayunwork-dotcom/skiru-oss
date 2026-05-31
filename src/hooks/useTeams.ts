import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '../lib/supabase'
import { sanitizeError } from '../lib/errors'

export interface Team {
  id: string
  org_id: string
  name: string
  created_at: string
}

async function fetchTeams(): Promise<Team[]> {
  const { data, error } = await supabase
    .from('teams')
    .select('*')
    .order('name')
  if (error) throw error
  return data ?? []
}

export function useTeams() {
  return useQuery({ queryKey: ['teams'], queryFn: fetchTeams })
}

export function useCreateTeam() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ orgId, name }: { orgId: string; name: string }) => {
      const { error } = await supabase.from('teams').insert({ org_id: orgId, name })
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['teams'] })
      toast.success('Team created')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to create team.')),
  })
}

export function useRenameTeam() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const { error } = await supabase.from('teams').update({ name }).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['teams'] })
      qc.invalidateQueries({ queryKey: ['employees'] })
      toast.success('Team renamed')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to rename team.')),
  })
}

export function useDeleteTeam() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      // Unassign employees from this team first
      const { error: empErr } = await supabase
        .from('employees')
        .update({ team_id: null, team: null })
        .eq('team_id', id)
      if (empErr) throw empErr
      const { error } = await supabase.from('teams').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['teams'] })
      qc.invalidateQueries({ queryKey: ['employees'] })
      toast.success('Team deleted')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to delete team.')),
  })
}
