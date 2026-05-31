import { useState } from 'react'
import { X, Trash2 } from 'lucide-react'
import { useCreateRole } from '../../hooks/useRoles'
import { useSkillSets } from '../../hooks/useSkillSets'
import type { Priority } from '../../lib/types'

const PRIORITIES: Priority[] = ['critical', 'high', 'medium', 'low']

interface AddRoleModalProps {
  orgId: string
  onClose: () => void
}

interface SkillSetRow {
  skill_set_id: string
  skill_set_name: string
  priority: Priority
}

export function AddRoleModal({ orgId, onClose }: AddRoleModalProps) {
  const [roleName, setRoleName] = useState('')
  const [description, setDescription] = useState<string | null>(null)
  const [skillSetRows, setSkillSetRows] = useState<SkillSetRow[]>([])
  const [selectedSkillSetId, setSelectedSkillSetId] = useState('')

  const { data: allSkillSets } = useSkillSets()
  const create = useCreateRole()

  const usedIds = new Set(skillSetRows.map(r => r.skill_set_id))
  const availableSkillSets = allSkillSets?.filter(s => !usedIds.has(s.id)) ?? []

  function addSkillSet() {
    const skillSet = allSkillSets?.find(s => s.id === selectedSkillSetId)
    if (!skillSet) return
    setSkillSetRows(prev => [...prev, { skill_set_id: skillSet.id, skill_set_name: skillSet.name, priority: 'medium' }])
    setSelectedSkillSetId('')
  }

  function removeRow(skillSetId: string) {
    setSkillSetRows(prev => prev.filter(r => r.skill_set_id !== skillSetId))
  }

  function updatePriority(skillSetId: string, priority: Priority) {
    setSkillSetRows(prev => prev.map(r => r.skill_set_id === skillSetId ? { ...r, priority } : r))
  }

  async function handleSave() {
    if (!roleName.trim()) return
    await create.mutateAsync({
      org_id: orgId,
      name: roleName.trim(),
      description,
      skill_sets: skillSetRows.map(r => ({ skill_set_id: r.skill_set_id, priority: r.priority })),
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 animate-backdrop">
      <div className="absolute inset-0 bg-black/10 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 h-full flex items-center justify-center pointer-events-none">
      <div className="pointer-events-auto bg-surface border border-border rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="font-semibold text-ink">Add Role</h2>
          <button
            aria-label="Close modal"
            onClick={onClose}
            className="p-1.5 rounded-lg text-ink-muted hover:bg-border-light transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div>
            <label className="text-xs font-medium text-ink-secondary mb-1 block">Role Name</label>
            <input
              type="text"
              value={roleName}
              onChange={e => setRoleName(e.target.value)}
              placeholder="e.g. ML Engineer"
              className="w-full px-3 py-2 rounded-lg border border-border bg-surface text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-ink-secondary mb-1 block">Description</label>
            <input
              type="text"
              value={description ?? ''}
              onChange={e => setDescription(e.target.value || null)}
              placeholder="What does this role do?"
              className="w-full px-3 py-2 rounded-lg border border-border bg-surface text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-ink-secondary mb-2 block">Required Skill Sets</label>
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
                        onClick={() => updatePriority(row.skill_set_id, p)}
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
                    aria-label="Remove skill set"
                    className="p-1 text-ink-muted hover:text-danger hover:bg-danger/10 rounded transition-colors"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}

              {skillSetRows.length === 0 && (
                <p className="text-xs text-ink-muted py-1">No skill sets added yet.</p>
              )}

              <div className="flex gap-2">
                <select
                  value={selectedSkillSetId}
                  onChange={e => setSelectedSkillSetId(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-sm rounded-lg border border-border bg-canvas text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
                >
                  <option value="">Add a skill set...</option>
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
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 p-5 border-t border-border">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm text-ink-secondary hover:bg-border-light transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!roleName.trim() || create.isPending}
            className="px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium disabled:opacity-50 hover:bg-accent/90 transition-colors"
          >
            {create.isPending ? 'Saving…' : 'Save Role'}
          </button>
        </div>
      </div>
      </div>
    </div>
  )
}
