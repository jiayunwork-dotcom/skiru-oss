import { useState } from 'react'
import { Plus, Sparkles } from 'lucide-react'
import { useRoles, useDeleteRole, useCreateRole } from '../hooks/useRoles'
import { useAuthEmployee } from '../hooks/useAuthEmployee'
import { useSuggestRoles } from '../hooks/useSuggestRoles'
import { RoleCard } from '../components/roles/RoleCard'
import type { RoleWithSkillSets } from '../lib/types'
import { AddRoleModal } from '../components/roles/AddRoleModal'
import { SkeletonCard } from '../components/ui/Skeleton'
import { EmptyState } from '../components/ui/EmptyState'

export function RolesPage() {
  const [showModal, setShowModal] = useState(false)
  const [suggestions, setSuggestions] = useState<{ name: string; description: string }[] | null>(null)
  const { data: roles, isPending } = useRoles()
  const { mutate: deleteRole } = useDeleteRole()
  const { mutateAsync: createRole } = useCreateRole()
  const { employee } = useAuthEmployee()
  const { mutateAsync: suggestRoles, isPending: suggesting } = useSuggestRoles()

  function handleDuplicate(role: RoleWithSkillSets) {
    if (!employee) return
    createRole({
      org_id: employee.org_id,
      name: `${role.name} (Copy)`,
      description: role.description,
      skill_sets: role.skill_sets.map(rss => ({
        skill_set_id: rss.skill_set_id,
        priority: rss.priority,
      })),
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink tracking-tight">Roles</h1>
          <p className="text-sm text-ink-secondary mt-1">Define roles and their skill requirements.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={async () => {
              const result = await suggestRoles()
              setSuggestions(result.roles)
            }}
            disabled={!employee || suggesting}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-accent/30 text-accent text-sm font-medium hover:bg-accent/5 disabled:opacity-50 transition-colors"
          >
            <Sparkles size={15} /> {suggesting ? 'Thinking…' : 'AI Suggest'}
          </button>
          <button
            onClick={() => setShowModal(true)}
            disabled={!employee}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent/90 disabled:opacity-50 transition-colors"
          >
            <Plus size={15} /> Add Role
          </button>
        </div>
      </div>

      {/* AI Suggestions */}
      {suggestions && suggestions.length > 0 && (
        <div className="bg-gradient-to-br from-accent/5 to-accent/10 border border-accent/20 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles size={14} className="text-accent" />
              <h3 className="text-sm font-bold text-accent">AI Suggestions — click to add</h3>
            </div>
            <button onClick={() => setSuggestions(null)} className="text-xs text-ink-muted hover:text-ink-secondary">Dismiss</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {suggestions.map(s => (
              <button
                key={s.name}
                onClick={() => {
                  if (!employee) return
                  createRole({
                    org_id: employee.org_id,
                    name: s.name,
                    description: s.description,
                    skill_sets: [],
                  })
                  setSuggestions(prev => prev?.filter(r => r.name !== s.name) ?? null)
                }}
                className="flex flex-col items-start gap-1 p-3 rounded-lg border border-dashed border-accent/30 hover:bg-accent/5 transition-colors text-left"
              >
                <div className="flex items-center gap-1.5">
                  <Plus size={12} className="text-accent" />
                  <span className="text-sm font-semibold text-accent">{s.name}</span>
                </div>
                <span className="text-xs text-ink-secondary">{s.description}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {isPending && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}
      {!isPending && (!roles || roles.length === 0) && (
        <EmptyState title="No roles yet" description="Add your first role or generate one with AI." />
      )}
      {!isPending && roles && roles.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {roles.map(role => (
            <RoleCard key={role.id} role={role} onDelete={id => deleteRole(id)} onDuplicate={handleDuplicate} />
          ))}
        </div>
      )}

      {showModal && employee && (
        <AddRoleModal orgId={employee.org_id} onClose={() => setShowModal(false)} />
      )}
    </div>
  )
}
