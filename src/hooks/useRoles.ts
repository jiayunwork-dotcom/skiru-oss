import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '../lib/supabase'
import { sanitizeError } from '../lib/errors'
import type { RoleWithSkillSets } from '../lib/types'

async function fetchRoles(): Promise<RoleWithSkillSets[]> {
  const { data, error } = await supabase
    .from('roles')
    .select(`
      *,
      skill_sets:role_skill_sets(
        *,
        skill_set:skill_sets(*)
      )
    `)
    .order('name')

  if (error) throw error
  return (data ?? []) as RoleWithSkillSets[]
}

export function useRoles() {
  return useQuery({ queryKey: ['roles'], queryFn: fetchRoles })
}

interface CreateRoleInput {
  org_id: string
  name: string
  description: string | null
  skill_sets: { skill_set_id: string; priority: string }[]
}

async function createRole(input: CreateRoleInput): Promise<void> {
  // 1. Create the role
  const { data: role, error: roleError } = await supabase
    .from('roles')
    .insert({ org_id: input.org_id, name: input.name, description: input.description })
    .select('id')
    .single()

  if (roleError) throw roleError

  // 2. Insert role_skill_sets
  if (input.skill_sets.length > 0) {
    const rows = input.skill_sets.map(s => ({
      role_id: role.id,
      skill_set_id: s.skill_set_id,
      priority: s.priority,
    }))
    const { error: reqError } = await supabase
      .from('role_skill_sets')
      .insert(rows)
    if (reqError) throw reqError
  }
}

export function useCreateRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createRole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] })
      toast.success('Role created')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to create role.')),
  })
}

interface UpdateRoleSkillSetsInput {
  roleId: string
  skill_sets: { skill_set_id: string; priority: string }[]
}

async function updateRoleSkillSets({ roleId, skill_sets }: UpdateRoleSkillSetsInput): Promise<void> {
  // Delete existing skill sets
  const { error: delError } = await supabase
    .from('role_skill_sets')
    .delete()
    .eq('role_id', roleId)
  if (delError) throw delError

  // Insert new skill sets
  if (skill_sets.length > 0) {
    const rows = skill_sets.map(s => ({
      role_id: roleId,
      skill_set_id: s.skill_set_id,
      priority: s.priority,
    }))
    const { error: insError } = await supabase
      .from('role_skill_sets')
      .insert(rows)
    if (insError) throw insError
  }
}

export function useUpdateRoleSkillSets() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateRoleSkillSets,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] })
      queryClient.invalidateQueries({ queryKey: ['employee'] })
      toast.success('Role skill sets updated')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to update role skill sets.')),
  })
}

interface UpdateRoleInput {
  id: string
  name: string
  description: string | null
}

export function useUpdateRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: UpdateRoleInput) => {
      const { error } = await supabase
        .from('roles')
        .update({ name: input.name, description: input.description })
        .eq('id', input.id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] })
      queryClient.invalidateQueries({ queryKey: ['employee'] })
      toast.success('Role updated')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to update role.')),
  })
}

export function useDeleteRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (roleId: string) => {
      const { error } = await supabase.from('roles').delete().eq('id', roleId)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] })
      toast.success('Role deleted')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to delete role.')),
  })
}
