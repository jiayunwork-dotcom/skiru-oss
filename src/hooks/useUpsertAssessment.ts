import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '../lib/supabase'
import { sanitizeError } from '../lib/errors'
import type { ProficiencyLevel, AssessmentType } from '../lib/types'

interface UpsertAssessmentInput {
  employee_id: string
  org_id: string
  skill_id: string
  level: ProficiencyLevel
  assessment_type?: AssessmentType
  old_level?: ProficiencyLevel
}

async function upsertAssessment(input: UpsertAssessmentInput): Promise<void> {
  const { employee_id, org_id, skill_id, level, assessment_type = 'self', old_level } = input

  const row: Record<string, unknown> = {
    employee_id,
    skill_id,
    level,
    assessment_type,
    assessed_at: new Date().toISOString(),
  }

  const { error } = await supabase
    .from('assessments')
    .upsert(row, { onConflict: 'employee_id,skill_id,assessment_type' })
  if (error) throw error

  const action =
    old_level != null && old_level > 0 && level > old_level
      ? 'level_up'
      : old_level == null || old_level === 0
      ? 'new_skill'
      : 'assessment'

  const { error: logError } = await supabase.from('activity_log').insert({
    org_id,
    employee_id,
    skill_id,
    action,
    old_level: old_level ?? null,
    new_level: level,
  })
  if (logError) throw logError
}

export function useUpsertAssessment(employeeId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: upsertAssessment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employee', employeeId] })
      queryClient.invalidateQueries({ queryKey: ['matrix'] })
      queryClient.invalidateQueries({ queryKey: ['employees'] })
      queryClient.invalidateQueries({ queryKey: ['activity_log'] })
      queryClient.invalidateQueries({ queryKey: ['category_strength'] })
      queryClient.invalidateQueries({ queryKey: ['gap_analysis'] })
      toast.success('Skill level updated')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to update skill.')),
  })
}
