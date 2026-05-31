import { useMutation } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

export interface EmployeeSummary {
  headline: string
  strengths: string[]
  growth_areas: string[]
  recent_progress: string
  recommendation: string
}

async function generateSummary(employeeId: string): Promise<EmployeeSummary> {
  const { data, error } = await supabase.functions.invoke('employee-summary', {
    body: { employeeId },
  })
  if (error) throw error
  return data as EmployeeSummary
}

export function useEmployeeSummary() {
  return useMutation({ mutationFn: generateSummary })
}
