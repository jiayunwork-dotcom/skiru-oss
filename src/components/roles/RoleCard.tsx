import { useState } from 'react'
import { Trash2, Pencil, Copy } from 'lucide-react'
import { EditRoleModal } from './EditRoleModal'
import type { RoleWithSkillSets } from '../../lib/types'

const PRIORITY_COLORS: Record<string, string> = {
  critical: 'bg-danger/10 text-danger',
  high:     'bg-warning/10 text-warning',
  medium:   'bg-accent/10 text-accent',
  low:      'bg-ink-muted/10 text-ink-muted',
}

interface RoleCardProps {
  role: RoleWithSkillSets
  onDelete: (id: string) => void
  onDuplicate?: (role: RoleWithSkillSets) => void
}

export function RoleCard({ role, onDelete, onDuplicate }: RoleCardProps) {
  const [editing, setEditing] = useState(false)

  return (
    <>
    {editing && <EditRoleModal role={role} onClose={() => setEditing(false)} />}
    <div className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-ink truncate">{role.name}</h3>
          {role.description && (
            <p className="text-xs text-ink-secondary mt-0.5 line-clamp-2">{role.description}</p>
          )}
        </div>
        <div className="flex gap-1 shrink-0">
          <button
            aria-label="Edit role"
            onClick={() => setEditing(true)}
            className="p-1.5 rounded-lg text-ink-muted hover:text-accent hover:bg-accent/10 transition-colors"
          >
            <Pencil size={15} />
          </button>
          {onDuplicate && (
            <button
              aria-label="Duplicate role"
              onClick={() => onDuplicate(role)}
              className="p-1.5 rounded-lg text-ink-muted hover:text-accent hover:bg-accent/10 transition-colors"
            >
              <Copy size={15} />
            </button>
          )}
          <button
            aria-label="Delete role"
            onClick={() => {
              if (window.confirm(`Delete role "${role.name}"?`)) {
                onDelete(role.id)
              }
            }}
            className="p-1.5 rounded-lg text-ink-muted hover:text-danger hover:bg-danger/10 transition-colors"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* Skill set tags */}
      <div className="flex flex-wrap gap-1.5">
        {role.skill_sets.map(rss => (
          <span
            key={rss.id}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${PRIORITY_COLORS[rss.priority]}`}
          >
            {rss.skill_set.name}
          </span>
        ))}
        {role.skill_sets.length === 0 && (
          <span className="text-xs text-ink-muted">No skill sets assigned</span>
        )}
      </div>

      {/* Footer */}
      <p className="text-xs text-ink-muted">
        {role.skill_sets.length} skill set{role.skill_sets.length !== 1 ? 's' : ''} required
      </p>
    </div>
    </>
  )
}
