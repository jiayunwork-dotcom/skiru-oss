import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '../lib/supabase'
import { sanitizeError } from '../lib/errors'

export function useToggleFocusSkill() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, isFocus }: { id: string; isFocus: boolean }) => {
      const { error } = await supabase.from('skills').update({ is_focus: isFocus }).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['skills'] })
      qc.invalidateQueries({ queryKey: ['matrix'] })
      toast.success('Focus updated')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to update focus.')),
  })
}
