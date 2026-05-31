import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '../lib/supabase'
import { sanitizeError } from '../lib/errors'
import type { Employee, RoleLevel } from '../lib/types'

interface CreateEmployeeInput {
  org_id: string
  full_name: string
  email: string
  role: string
  role_id: string | null
  level: RoleLevel | null
  manager_id: string | null
  is_manager: boolean
  team: string | null
  team_id: string | null
  avatar_color?: string
  hired_at?: string | null
}

interface UpdateEmployeeInput {
  id: string
  full_name?: string
  role?: string
  role_id?: string | null
  level?: RoleLevel | null
  manager_id?: string | null
  is_manager?: boolean
  team?: string | null
  team_id?: string | null
  hired_at?: string | null
}

async function createEmployee(input: CreateEmployeeInput): Promise<Employee> {
  const { data, error } = await supabase
    .from('employees')
    .insert({ ...input, is_active: true })
    .select()
    .single()
  if (error) throw error
  return data
}

async function updateEmployee({ id, ...patch }: UpdateEmployeeInput): Promise<void> {
  const { error } = await supabase.from('employees').update(patch).eq('id', id)
  if (error) throw error
}

export function useCreateEmployee() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createEmployee,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] })
      toast.success('Employee added')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to add employee.')),
  })
}

export function useUpdateEmployee() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateEmployee,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['employees'] })
      queryClient.invalidateQueries({ queryKey: ['employee', variables.id] })
      toast.success('Employee updated')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to update employee.')),
  })
}

export function useDeleteEmployee() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('employees').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] })
      toast.success('Employee deleted')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to delete employee.')),
  })
}
