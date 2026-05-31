import { useState } from 'react'
import { Plus, Users } from 'lucide-react'
import { useT } from '../lib/i18n'
import { toast } from 'sonner'
import { EmployeeCard } from '../components/employees/EmployeeCard'
import { AddEmployeeModal } from '../components/employees/AddEmployeeModal'
import { SkeletonCard } from '../components/ui/Skeleton'
import { EmptyState } from '../components/ui/EmptyState'
import { useEmployees } from '../hooks/useEmployees'
import { useAuthEmployee } from '../hooks/useAuthEmployee'
import { useRoles } from '../hooks/useRoles'
import { supabase } from '../lib/supabase'
import { useQueryClient } from '@tanstack/react-query'

export function EmployeesPage() {
  const t = useT()
  const { data: employees, isPending } = useEmployees()
  const { employee: authEmployee } = useAuthEmployee()
  const { data: roles } = useRoles()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [bulkMode, setBulkMode] = useState(false)

  function toggleSelect(id: string) {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) { next.delete(id) } else { next.add(id) }
      return next
    })
  }

  async function handleBulkAssign(roleId: string) {
    if (selectedIds.size === 0) return
    const role = roles?.find(r => r.id === roleId)
    const { error } = await supabase
      .from('employees')
      .update({ role_id: roleId, role: role?.name ?? '' })
      .in('id', [...selectedIds])
    if (error) { toast.error('Failed to assign role'); return }
    toast.success(`Assigned role to ${selectedIds.size} employee${selectedIds.size > 1 ? 's' : ''}`)
    setSelectedIds(new Set())
    setBulkMode(false)
    queryClient.invalidateQueries({ queryKey: ['employees'] })
  }

  const filtered = (employees ?? []).filter(emp =>
    emp.full_name.toLowerCase().includes(search.toLowerCase()) ||
    (emp.role ?? '').toLowerCase().includes(search.toLowerCase()) ||
    (emp.team ?? '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink tracking-tight">{t('employees.title')}</h1>
          <p className="text-sm text-ink-secondary mt-1">{t('employees.subtitle')}</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          disabled={!authEmployee}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus size={15} />
          {t('employees.addEmployee')}
        </button>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <input
          type="search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={t('employees.filterPlaceholder')}
          className="w-full max-w-sm px-3 py-2 rounded-lg border border-border bg-surface text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent"
        />
        <button
          onClick={() => { setBulkMode(!bulkMode); setSelectedIds(new Set()) }}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm border transition-colors ${
            bulkMode ? 'bg-accent text-white border-accent' : 'border-border text-ink-secondary hover:bg-canvas'
          }`}
        >
          <Users size={14} /> {bulkMode ? 'Cancel' : 'Bulk Assign'}
        </button>
        {bulkMode && selectedIds.size > 0 && roles && (
          <select
            onChange={e => { if (e.target.value) handleBulkAssign(e.target.value) }}
            defaultValue=""
            className="px-3 py-2 rounded-lg border border-accent bg-surface text-sm text-ink focus:outline-none"
          >
            <option value="" disabled>Assign {selectedIds.size} to role…</option>
            {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        )}
      </div>

      {isPending && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {!isPending && filtered.length === 0 && (
        <EmptyState
          title={search ? 'No results' : 'No employees yet'}
          description={search ? 'Try a different search term.' : 'Add your first employee above.'}
        />
      )}

      {filtered.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(emp => (
            <div key={emp.id} className="relative">
              {bulkMode && (
                <div
                  className="absolute top-3 left-3 z-10"
                  onClick={e => { e.stopPropagation(); toggleSelect(emp.id) }}
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.has(emp.id)}
                    onChange={() => toggleSelect(emp.id)}
                    className="w-4 h-4 accent-accent cursor-pointer"
                  />
                </div>
              )}
              <div className={bulkMode && selectedIds.has(emp.id) ? 'ring-2 ring-accent rounded-xl' : ''}>
                <EmployeeCard employee={emp} />
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && authEmployee && (
        <AddEmployeeModal orgId={authEmployee.org_id} onClose={() => setShowModal(false)} />
      )}
    </div>
  )
}
