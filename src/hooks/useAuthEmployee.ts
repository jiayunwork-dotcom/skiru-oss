import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Employee } from '../lib/types'

export type AuthEmployee = Employee & { org_role: string }

async function fetchAuthEmployee(): Promise<AuthEmployee | null> {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.user) return null

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('employee_id, org_id, org_role')
    .eq('id', session.user.id)
    .single()

  if (profileError || !profile?.employee_id) return null

  const { data: emp, error: empError } = await supabase
    .from('employees')
    .select('*')
    .eq('id', profile.employee_id)
    .single()

  if (empError) return null

  const org_role = profile.org_role ?? 'member'

  // Admins and owners always have manager privileges
  if (org_role === 'owner' || org_role === 'admin') {
    return { ...emp, is_manager: true, org_role }
  }

  return { ...emp, org_role }
}

export function useAuthEmployee() {
  const { data: employee = null } = useQuery({
    queryKey: ['auth_employee'],
    queryFn: fetchAuthEmployee,
    staleTime: 5 * 60 * 1000, // cache for 5 minutes
  })
  return { employee }
}
