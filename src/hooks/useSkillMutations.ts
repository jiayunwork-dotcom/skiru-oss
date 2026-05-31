import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '../lib/supabase'
import { sanitizeError } from '../lib/errors'

export function useCreateSkill() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ orgId, skillSetId, name, description }: { orgId: string; skillSetId: string; name: string; description?: string }) => {
      const { error } = await supabase.from('skills').insert({ org_id: orgId, skill_set_id: skillSetId, name, ...(description ? { description } : {}) })
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['skills'] })
      qc.invalidateQueries({ queryKey: ['matrix'] })
      toast.success('Skill added')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to add skill.')),
  })
}

export function useUpdateSkill() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, name, description }: { id: string; name: string; description?: string }) => {
      const { error } = await supabase.from('skills').update({ name, description: description ?? null }).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['skills'] })
      qc.invalidateQueries({ queryKey: ['matrix'] })
      toast.success('Skill updated')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to update skill.')),
  })
}

export function useReassignSkill() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, skillSetId }: { id: string; skillSetId: string }) => {
      const { error } = await supabase.from('skills').update({ skill_set_id: skillSetId }).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['skills'] })
      qc.invalidateQueries({ queryKey: ['matrix'] })
      toast.success('Skill reassigned')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to reassign skill.')),
  })
}

export function useDeleteSkill() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('skills').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['skills'] })
      qc.invalidateQueries({ queryKey: ['matrix'] })
      toast.success('Skill deleted')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to delete skill.')),
  })
}
