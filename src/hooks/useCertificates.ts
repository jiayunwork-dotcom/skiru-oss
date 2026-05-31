import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '../lib/supabase'
import { sanitizeError } from '../lib/errors'
import type { CertificateWithStatus } from '../lib/types'

async function fetchCertificates(): Promise<CertificateWithStatus[]> {
  const { data, error } = await supabase
    .from('certificate_status')
    .select('*')
    .order('expires_at', { ascending: true, nullsFirst: false })
  if (error) throw error
  return data ?? []
}

async function fetchEmployeeCertificates(employeeId: string): Promise<CertificateWithStatus[]> {
  const { data, error } = await supabase
    .from('certificate_status')
    .select('*')
    .eq('employee_id', employeeId)
    .order('expires_at', { ascending: true, nullsFirst: false })
  if (error) throw error
  return data ?? []
}

export function useCertificates() {
  return useQuery({ queryKey: ['certificates'], queryFn: fetchCertificates })
}

export function useEmployeeCertificates(employeeId: string) {
  return useQuery({
    queryKey: ['certificates', employeeId],
    queryFn: () => fetchEmployeeCertificates(employeeId),
  })
}

interface CreateCertInput {
  org_id: string
  employee_id: string
  skill_id?: string | null
  name: string
  issuer: string
  credential_id?: string
  issued_at: string
  expires_at?: string | null
  notes?: string
}

export function useCreateCertificate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: CreateCertInput) => {
      const { error } = await supabase.from('certificates').insert(input)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['certificates'] })
      toast.success('Certificate added')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to add certificate.')),
  })
}

export function useDeleteCertificate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('certificates').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['certificates'] })
      toast.success('Certificate removed')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to remove certificate.')),
  })
}

export function useRenewCertificate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, newExpiresAt }: { id: string; newExpiresAt: string }) => {
      const { error } = await supabase
        .from('certificates')
        .update({ expires_at: newExpiresAt, status: 'renewed' })
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['certificates'] })
      toast.success('Certificate renewed')
    },
    onError: (e: Error) => toast.error(sanitizeError(e, 'Failed to renew certificate.')),
  })
}
