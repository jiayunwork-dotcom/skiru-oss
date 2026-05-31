import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useCreateEmployee } from '../../hooks/useEmployeeMutations'
import { useRoles } from '../../hooks/useRoles'
import { useEmployees } from '../../hooks/useEmployees'
import { useTeams } from '../../hooks/useTeams'
import type { RoleLevel } from '../../lib/types'

const COLORS = ['#4361EE', '#7C3AED', '#0EA5E9', '#10B981', '#F59E0B', '#EF4444', '#EC4899']

const ROLE_LEVELS: { value: RoleLevel; label: string; color: string }[] = [
  { value: 'junior',       label: 'Junior',       color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  { value: 'intermediate', label: 'Intermediate', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  { value: 'expert',       label: 'Expert',       color: 'bg-violet-100 text-violet-700 border-violet-200' },
  { value: 'manager',      label: 'Manager',      color: 'bg-amber-100 text-amber-700 border-amber-200' },
]

interface AddEmployeeModalProps {
  orgId: string
  onClose: () => void
}

export function AddEmployeeModal({ orgId, onClose }: AddEmployeeModalProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [roleId, setRoleId] = useState<string>('')
  const [level, setLevel] = useState<RoleLevel | ''>('')
  const [managerId, setManagerId] = useState<string>('')
  const [isManager, setIsManager] = useState(false)
  const [team, setTeam] = useState('')
  const [hiredAt, setHiredAt] = useState('')
  const [color, setColor] = useState(COLORS[0])

  const { mutate: createEmployee, isPending, error } = useCreateEmployee()
  const { data: roles } = useRoles()
  const { data: employees } = useEmployees()
  const { data: teams } = useTeams()
  const managers = employees?.filter(e => e.is_manager) ?? []

  function handleSave() {
    if (!fullName.trim() || !email.trim()) return
    const selectedRole = roles?.find(r => r.id === roleId)
    const selectedTeam = teams?.find(t => t.id === team)
    createEmployee(
      {
        org_id: orgId,
        full_name: fullName.trim(),
        email: email.trim(),
        role: selectedRole?.name ?? '',
        role_id: roleId || null,
        level: level || null,
        manager_id: managerId || null,
        is_manager: isManager,
        team: selectedTeam?.name ?? null,
        team_id: team || null,
        hired_at: hiredAt || null,
        avatar_color: color,
      },
      { onSuccess: onClose }
    )
  }

  return createPortal(
    <div className="fixed inset-0 z-50 animate-backdrop">
      <div className="absolute inset-0 bg-black/10 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 h-full flex items-center justify-center pointer-events-none">
      <div className="pointer-events-auto bg-surface border border-border rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="font-semibold text-ink">Add Employee</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-ink-muted hover:bg-canvas transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <div>
            <label className="text-xs font-medium text-ink-secondary block mb-1">Full Name *</label>
            <input
              type="text"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              placeholder="Jane Smith"
              className="w-full px-3 py-2 rounded-lg border border-border bg-surface text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-ink-secondary block mb-1">Email *</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="jane@novalutions.de"
              className="w-full px-3 py-2 rounded-lg border border-border bg-surface text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-ink-secondary block mb-1">Role</label>
              <select
                value={roleId}
                onChange={e => setRoleId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-surface text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
              >
                <option value="">No role</option>
                {roles?.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-ink-secondary block mb-1">Team</label>
              <select
                value={team}
                onChange={e => setTeam(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-surface text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
              >
                <option value="">No team</option>
                {teams?.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
          </div>
          {roleId && (
            <div>
              <label className="text-xs font-medium text-ink-secondary block mb-1">Level</label>
              <div className="flex gap-2">
                {ROLE_LEVELS.map(l => (
                  <button
                    key={l.value}
                    type="button"
                    onClick={() => setLevel(prev => prev === l.value ? '' : l.value)}
                    className={`px-3 py-1.5 text-xs rounded-lg border transition-colors ${
                      level === l.value
                        ? l.color + ' border-current font-semibold'
                        : 'border-border text-ink-secondary hover:bg-canvas'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-ink-secondary block mb-1">Manager</label>
              <select
                value={managerId}
                onChange={e => setManagerId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-surface text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
              >
                <option value="">No manager</option>
                {managers.map(m => <option key={m.id} value={m.id}>{m.full_name}</option>)}
              </select>
            </div>
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isManager}
                  onChange={e => setIsManager(e.target.checked)}
                  className="w-4 h-4 accent-accent"
                />
                <span className="text-xs font-medium text-ink-secondary">Is Manager</span>
              </label>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-ink-secondary block mb-1">Hire Date</label>
            <input
              type="date"
              value={hiredAt}
              onChange={e => setHiredAt(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-surface text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-ink-secondary block mb-1">Avatar Color</label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-6 h-6 rounded-full transition-transform ${color === c ? 'scale-125 ring-2 ring-offset-1 ring-accent' : 'hover:scale-110'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {error && (
            <p className="text-xs text-danger">{(error as Error).message}</p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 p-5 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm text-ink-secondary hover:bg-canvas transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!fullName.trim() || !email.trim() || isPending}
            className="px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium disabled:opacity-50 hover:bg-accent/90 transition-colors"
          >
            {isPending ? 'Adding…' : 'Add Employee'}
          </button>
        </div>
      </div>
      </div>
    </div>,
    document.body
  )
}
