import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '../lib/supabase'
import { sanitizeError } from '../lib/errors'

export interface SkillSet { id: string; name: string; org_id: string; sort_order: number }

export function useSkillSets() {
  return useQuery({
    queryKey: ['skill_sets'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('skill_sets')
        .select('*')
        .order('sort_order')
      if (error) throw error
      return (data ?? []) as SkillSet[]
    },
  })
}

export function useCreateSkillSet() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ orgId, name }: { orgId: string; name: string }) => {
      const { error } = await supabase.from('skill_sets').insert({ org_id: orgId, name })
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['skill_sets'] })
      qc.invalidateQueries({ queryKey: ['skills'] })
      toast.success('Skill set added')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to add skill set.')),
  })
}

export function useUpdateSkillSet() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const { error } = await supabase.from('skill_sets').update({ name }).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['skill_sets'] })
      qc.invalidateQueries({ queryKey: ['skills'] })
      toast.success('Skill set updated')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to update skill set.')),
  })
}

export function useDeleteSkillSet() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('skill_sets').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['skill_sets'] })
      qc.invalidateQueries({ queryKey: ['skills'] })
      toast.success('Skill set deleted')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to delete skill set.')),
  })
}

export {
  useSkillSets as useCategories,
  useCreateSkillSet as useCreateCategory,
  useUpdateSkillSet as useUpdateCategory,
  useDeleteSkillSet as useDeleteCategory,
}
