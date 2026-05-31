import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '../lib/supabase'
import { sanitizeError } from '../lib/errors'

export function usePublishAssessments(employeeId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from('assessments')
        .update({ is_published: true })
        .eq('employee_id', employeeId)
        .eq('assessment_type', 'manager')
        .eq('is_published', false)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['employee', employeeId] })
      toast.success('Manager assessments published')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to publish assessments.')),
  })
}
