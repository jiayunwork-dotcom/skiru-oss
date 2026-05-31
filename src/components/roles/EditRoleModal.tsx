import { useState } from 'react'
import { X, Trash2, Plus } from 'lucide-react'
import { useUpdateRoleSkillSets, useUpdateRole } from '../../hooks/useRoles'
import type { RoleWithSkillSets, Priority } from '../../lib/types'
import { useSkillSets } from '../../hooks/useSkillSets'

const PRIORITIES: Priority[] = ['critical', 'high', 'medium', 'low']

interface EditRoleModalProps {
  role: RoleWithSkillSets
  onClose: () => void
}

interface SkillSetRow {
  skill_set_id: string
  skill_set_name: string
  priority: Priority
}

export function EditRoleModal({ role, onClose }: EditRoleModalProps) {
  const [roleName, setRoleName] = useState(role.name)
  const [description, setDescription] = useState(role.description ?? '')
  const [skillSetRows, setSkillSetRows] = useState<SkillSetRow[]>(
    role.skill_sets.map(rss => ({
      skill_set_id: rss.skill_set_id,
      skill_set_name: rss.skill_set.name,
      priority: rss.priority as Priority,
    }))
  )
  const [addingSkillSet, setAddingSkillSet] = useState(false)
  const [selectedSkillSetId, setSelectedSkillSetId] = useState('')

  const { data: allSkillSets } = useSkillSets()
  const { mutateAsync: updateSkillSets, isPending: updatingSkillSets } = useUpdateRoleSkillSets()
  const { mutateAsync: updateRole, isPending: updatingRole } = useUpdateRole()

  const usedSkillSetIds = new Set(skillSetRows.map(r => r.skill_set_id))
  const availableSkillSets = allSkillSets?.filter(s => !usedSkillSetIds.has(s.id)) ?? []

  function addSkillSet() {
    const skillSet = allSkillSets?.find(s => s.id === selectedSkillSetId)
    if (!skillSet) return
    setSkillSetRows(prev => [
      ...prev,
      { skill_set_id: skillSet.id, skill_set_name: skillSet.name, priority: 'medium' as Priority },
    ])
    setSelectedSkillSetId('')
    setAddingSkillSet(false)
  }

  function removeRow(skillSetId: string) {
    setSkillSetRows(prev => prev.filter(r => r.skill_set_id !== skillSetId))
  }

  function updateRow(skillSetId: string, patch: Partial<SkillSetRow>) {
    setSkillSetRows(prev => prev.map(r =>
      r.skill_set_id === skillSetId ? { ...r, ...patch } : r
    ))
  }

  async function handleSave() {
    await Promise.all([
      updateRole({
        id: role.id,
        name: roleName.trim(),
        description: description.trim() || null,
      }),
      updateSkillSets({
        roleId: role.id,
        skill_sets: skillSetRows.map(r => ({
          skill_set_id: r.skill_set_id,
          priority: r.priority,
        })),
      }),
    ])
    onClose()
  }

  const isPending = updatingSkillSets || updatingRole

  return (
    <div className="fixed inset-0 z-50 animate-backdrop">
      <div className="absolute inset-0 bg-black/10 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 h-full flex items-center justify-center pointer-events-none">
      <div className="pointer-events-auto bg-surface border border-border rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="font-semibold text-ink">Edit Role</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-ink-muted hover:bg-canvas transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Role name */}
          <div>
            <label className="text-xs font-medium text-ink-secondary mb-1 block">Role Name</label>
            <input
              type="text"
              value={roleName}
              onChange={e => setRoleName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-medium text-ink-secondary mb-1 block">Description</label>
            <input
              type="text"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="What does this role do?"
              className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-surface text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
            />
          </div>

          {/* Skill sets */}
          <div>
            <label className="text-xs font-medium text-ink-secondary mb-2 block">
              Required Skill Sets
            </label>

            <div className="space-y-2">
              {skillSetRows.map(row => (
                <div key={row.skill_set_id} className="flex items-center gap-2 rounded-lg border border-border p-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-ink font-medium truncate">{row.skill_set_name}</p>
                  </div>
                  <div className="flex gap-0.5">
                    {PRIORITIES.map(p => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => updateRow(row.skill_set_id, { priority: p })}
                        className={`px-2 py-0.5 text-[10px] font-medium rounded-md border transition-colors capitalize ${
                          row.priority === p
                            ? p === 'critical' ? 'bg-danger/10 text-danger border-danger/30'
                            : p === 'high' ? 'bg-warning/10 text-warning border-warning/30'
                            : p === 'medium' ? 'bg-accent/10 text-accent border-accent/30'
                            : 'bg-ink-muted/10 text-ink-muted border-ink-muted/30'
                            : 'border-border text-ink-muted hover:bg-canvas'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => removeRow(row.skill_set_id)}
                    className="p-1 text-ink-muted hover:text-danger hover:bg-danger/10 rounded transition-colors"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}

              {skillSetRows.length === 0 && (
                <p className="text-xs text-ink-muted py-2">No skill sets assigned. Add some below.</p>
              )}

              {addingSkillSet ? (
                <div className="flex gap-2">
                  <select
                    value={selectedSkillSetId}
                    onChange={e => setSelectedSkillSetId(e.target.value)}
                    className="flex-1 px-3 py-1.5 text-sm rounded-lg border border-border bg-canvas text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
                  >
                    <option value="">Select a skill set...</option>
                    {availableSkillSets.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                  <button
                    onClick={addSkillSet}
                    disabled={!selectedSkillSetId}
                    className="px-3 py-1.5 text-sm rounded-lg bg-accent text-white disabled:opacity-50"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => { setAddingSkillSet(false); setSelectedSkillSetId('') }}
                    className="px-3 py-1.5 text-sm rounded-lg border border-border text-ink-secondary hover:bg-canvas"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setAddingSkillSet(true)}
                  disabled={availableSkillSets.length === 0}
                  className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border border-dashed border-border text-ink-secondary hover:bg-canvas disabled:opacity-40 transition-colors"
                >
                  <Plus size={12} /> Add Skill Set
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 p-5 border-t border-border">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-ink-secondary hover:bg-canvas transition-colors">
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isPending || !roleName.trim()}
            className="px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium disabled:opacity-50 hover:bg-accent/90 transition-colors"
          >
            {isPending ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
      </div>
    </div>
  )
}
