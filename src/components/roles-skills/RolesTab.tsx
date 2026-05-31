import { useState } from 'react'
import { Plus, Sparkles, Pencil, Copy, Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import { useRoles, useDeleteRole, useCreateRole } from '../../hooks/useRoles'
import { useAuthEmployee } from '../../hooks/useAuthEmployee'
import { useSuggestRoles } from '../../hooks/useSuggestRoles'
import { EditRoleModal } from '../roles/EditRoleModal'
import { AddRoleModal } from '../roles/AddRoleModal'
import { SkeletonCard } from '../ui/Skeleton'
import { EmptyState } from '../ui/EmptyState'
import type { RoleWithSkillSets } from '../../lib/types'

const PRIORITY_CONFIG = {
  critical: { label: 'Critical', color: 'bg-danger/10 text-danger border-danger/20', dot: 'bg-danger' },
  high:     { label: 'High',     color: 'bg-warning/10 text-warning border-warning/20', dot: 'bg-warning' },
  medium:   { label: 'Medium',   color: 'bg-accent/10 text-accent border-accent/20', dot: 'bg-accent' },
  low:      { label: 'Low',      color: 'bg-ink-muted/10 text-ink-muted border-ink-muted/20', dot: 'bg-ink-muted' },
} as const

export function RolesTab() {
  const [showModal, setShowModal] = useState(false)
  const [suggestions, setSuggestions] = useState<{ name: string; description: string }[] | null>(null)
  const [expandedRole, setExpandedRole] = useState<string | null>(null)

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
    <div className="space-y-4">
      {/* Intro + Actions */}
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-ink-muted">
          Define job roles with required skill sets. Assign roles to employees for gap analysis.
        </p>
        <div className="flex gap-2">
          <button
            onClick={async () => {
              const result = await suggestRoles()
              setSuggestions(result.roles)
            }}
            disabled={!employee || suggesting}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-accent/30 text-accent text-xs font-medium hover:bg-accent/5 disabled:opacity-50 transition-colors"
          >
            <Sparkles size={13} /> {suggesting ? 'Thinking...' : 'AI Suggest'}
          </button>
          <button
            onClick={() => setShowModal(true)}
            disabled={!employee}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-white text-xs font-medium hover:bg-accent/90 disabled:opacity-50 transition-colors"
          >
            <Plus size={13} /> Add Role
          </button>
        </div>
      </div>

      {/* Priority legend */}
      <div className="flex items-center gap-4 px-4 py-2.5 bg-canvas rounded-lg border border-border">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-ink-muted">Priority:</span>
        {(Object.entries(PRIORITY_CONFIG) as [string, typeof PRIORITY_CONFIG[keyof typeof PRIORITY_CONFIG]][]).map(([key, config]) => (
          <div key={key} className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${config.dot}`} />
            <span className="text-xs text-ink-secondary">{config.label}</span>
          </div>
        ))}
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

      {/* Loading */}
      {isPending && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {/* Empty state */}
      {!isPending && (!roles || roles.length === 0) && (
        <EmptyState
          title="No roles yet"
          description="Add your first role or generate one with AI."
        />
      )}

      {/* Role cards */}
      {!isPending && roles && roles.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {roles.map(role => (
            <RoleCardRedesigned
              key={role.id}
              role={role}
              isExpanded={expandedRole === role.id}
              onToggleExpand={() => setExpandedRole(prev => prev === role.id ? null : role.id)}
              onDelete={id => deleteRole(id)}
              onDuplicate={handleDuplicate}
            />
          ))}
        </div>
      )}

      {showModal && employee && (
        <AddRoleModal orgId={employee.org_id} onClose={() => setShowModal(false)} />
      )}
    </div>
  )
}

/* ── Redesigned Role Card ──────────────────────────────────────────── */

interface RoleCardProps {
  role: RoleWithSkillSets
  isExpanded: boolean
  onToggleExpand: () => void
  onDelete: (id: string) => void
  onDuplicate: (role: RoleWithSkillSets) => void
}

function RoleCardRedesigned({ role, isExpanded, onToggleExpand, onDelete, onDuplicate }: RoleCardProps) {
  const [editing, setEditing] = useState(false)

  // Group skill sets by priority for the expanded view
  const byPriority = role.skill_sets.reduce<Record<string, typeof role.skill_sets>>((acc, rss) => {
    ;(acc[rss.priority] ??= []).push(rss)
    return acc
  }, {})

  const priorityOrder = ['critical', 'high', 'medium', 'low'] as const

  return (
    <>
      {editing && <EditRoleModal role={role} onClose={() => setEditing(false)} />}
      <div className="bg-surface border border-border rounded-xl overflow-hidden hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)] transition-shadow">
        {/* Header */}
        <div className="p-5 pb-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-ink truncate mb-0.5">{role.name}</h3>
              {role.description && (
                <p className="text-xs text-ink-secondary mt-0.5 line-clamp-2">{role.description}</p>
              )}
            </div>
            <div className="flex gap-0.5 shrink-0">
              <button
                onClick={() => setEditing(true)}
                className="p-1.5 rounded-lg text-ink-muted hover:text-accent hover:bg-accent/10 transition-colors"
                title="Edit role"
              >
                <Pencil size={14} />
              </button>
              <button
                onClick={() => onDuplicate(role)}
                className="p-1.5 rounded-lg text-ink-muted hover:text-accent hover:bg-accent/10 transition-colors"
                title="Duplicate role"
              >
                <Copy size={14} />
              </button>
              <button
                onClick={() => { if (window.confirm(`Delete role "${role.name}"?`)) onDelete(role.id) }}
                className="p-1.5 rounded-lg text-ink-muted hover:text-danger hover:bg-danger/10 transition-colors"
                title="Delete role"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Skill set tags - compact view */}
        <div className="px-5 pb-3">
          <div className="flex flex-wrap gap-1.5">
            {role.skill_sets.slice(0, isExpanded ? undefined : 5).map(rss => (
              <span
                key={rss.id}
                className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${PRIORITY_CONFIG[rss.priority as keyof typeof PRIORITY_CONFIG]?.color ?? ''}`}
              >
                {rss.skill_set.name}
              </span>
            ))}
            {!isExpanded && role.skill_sets.length > 5 && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs text-ink-muted bg-canvas border border-border">
                +{role.skill_sets.length - 5} more
              </span>
            )}
            {role.skill_sets.length === 0 && (
              <span className="text-xs text-ink-muted italic">No skill sets assigned</span>
            )}
          </div>
        </div>

        {/* Expanded: grouped by priority */}
        {isExpanded && role.skill_sets.length > 0 && (
          <div className="mx-5 mb-4 pt-3 border-t border-border space-y-2">
            {priorityOrder.map(priority => {
              const sets = byPriority[priority]
              if (!sets?.length) return null
              const config = PRIORITY_CONFIG[priority]
              return (
                <div key={priority} className="flex items-start gap-2">
                  <div className="flex items-center gap-1.5 shrink-0 w-16 pt-0.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
                    <span className="text-[10px] font-medium text-ink-muted uppercase">{config.label}</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {sets.map(rss => (
                      <span key={rss.id} className="text-xs text-ink bg-canvas border border-border rounded-md px-1.5 py-0.5">
                        {rss.skill_set.name}
                      </span>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Footer */}
        <button
          onClick={onToggleExpand}
          className="w-full flex items-center justify-center gap-1 px-5 py-2.5 text-xs text-ink-muted hover:text-ink hover:bg-canvas border-t border-border transition-colors"
        >
          {role.skill_sets.length} skill set{role.skill_sets.length !== 1 ? 's' : ''} required
          {role.skill_sets.length > 0 && (
            isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />
          )}
        </button>
      </div>
    </>
  )
}
