import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { ActivityLogEntry } from '../lib/types'

async function fetchActivityLog(): Promise<ActivityLogEntry[]> {
  const { data, error } = await supabase
    .from('activity_log')
    .select('*, employee:employees(id, full_name, avatar_color), skill:skills(id, name)')
    .order('created_at', { ascending: false })
    .limit(20)
  if (error) throw error
  return data ?? []
}

export function useActivityLog() {
  return useQuery({ queryKey: ['activity_log'], queryFn: fetchActivityLog })
}

async function fetchEmployeeActivityLog(employeeId: string): Promise<ActivityLogEntry[]> {
  const { data, error } = await supabase
    .from('activity_log')
    .select('*, skill:skills(id, name)')
    .eq('employee_id', employeeId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export function useEmployeeActivityLog(employeeId: string) {
  return useQuery({
    queryKey: ['activity_log', employeeId],
    queryFn: () => fetchEmployeeActivityLog(employeeId),
    enabled: !!employeeId,
  })
}
