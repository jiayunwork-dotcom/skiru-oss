import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '../lib/supabase'
import { sanitizeError } from '../lib/errors'
import type { Priority } from '../lib/types'

interface CreateRequirementInput {
  orgId: string
  skillId: string
  team: string | null
  requiredCount: number
  minLevel: number
  priority: Priority
}

export function useCreateSkillRequirement() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: CreateRequirementInput) => {
      const { error } = await supabase.from('skill_requirements').insert({
        org_id: input.orgId,
        skill_id: input.skillId,
        team: input.team || null,
        required_count: input.requiredCount,
        min_level: input.minLevel,
        priority: input.priority,
      })
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['gap_analysis'] })
      toast.success('Skill requirement added')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to add requirement.')),
  })
}

export function useDeleteSkillRequirement() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('skill_requirements').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['gap_analysis'] })
      toast.success('Requirement removed')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to remove requirement.')),
  })
}
