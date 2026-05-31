import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useAuthEmployee } from '../../hooks/useAuthEmployee'
import { useSkills } from '../../hooks/useSkills'
import { useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from '../../hooks/useCategories'
import { useReassignSkill } from '../../hooks/useSkillMutations'
import { SkeletonCard } from '../ui/Skeleton'

const DOMAIN_COLORS = [
  { bg: 'bg-blue-50', border: 'border-blue-200', accent: 'text-blue-600', dot: 'bg-blue-400' },
  { bg: 'bg-violet-50', border: 'border-violet-200', accent: 'text-violet-600', dot: 'bg-violet-400' },
  { bg: 'bg-emerald-50', border: 'border-emerald-200', accent: 'text-emerald-600', dot: 'bg-emerald-400' },
  { bg: 'bg-amber-50', border: 'border-amber-200', accent: 'text-amber-600', dot: 'bg-amber-400' },
  { bg: 'bg-rose-50', border: 'border-rose-200', accent: 'text-rose-600', dot: 'bg-rose-400' },
  { bg: 'bg-cyan-50', border: 'border-cyan-200', accent: 'text-cyan-600', dot: 'bg-cyan-400' },
  { bg: 'bg-orange-50', border: 'border-orange-200', accent: 'text-orange-600', dot: 'bg-orange-400' },
  { bg: 'bg-indigo-50', border: 'border-indigo-200', accent: 'text-indigo-600', dot: 'bg-indigo-400' },
]

export function DomainsTab() {
  const [addingDomain, setAddingDomain] = useState(false)
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')
  const [assigningToDomain, setAssigningToDomain] = useState<string | null>(null)
  const [skillSearch, setSkillSearch] = useState('')

  const { employee } = useAuthEmployee()
  const { data: skills, isPending: skillsPending } = useSkills()
  const { data: categories, isPending: catsPending } = useCategories()
  const { mutate: createCategory } = useCreateCategory()
  const { mutate: updateCategory } = useUpdateCategory()
  const { mutate: deleteCategory } = useDeleteCategory()
  const { mutate: reassignSkill } = useReassignSkill()

  const isPending = skillsPending || catsPending

  function handleCreate() {
    if (!newName.trim() || !employee) return
    createCategory({ orgId: employee.org_id, name: newName.trim() })
    setNewName('')
    setAddingDomain(false)
  }

  function handleUpdate(id: string) {
    if (!editingName.trim()) return
    updateCategory({ id, name: editingName.trim() })
    setEditingId(null)
  }

  function handleDelete(id: string, name: string, skillCount: number) {
    if (skillCount > 0) {
      alert(`Reassign all skills in "${name}" to another skill set first.`)
      return
    }
    if (window.confirm(`Delete skill set "${name}"?`)) deleteCategory(id)
  }

  return (
    <div className="space-y-4">
      {/* Intro + Add */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-ink-muted">
          Skill sets group related skills together. Assign skills to skill sets to keep them organized.
        </p>
        {addingDomain ? (
          <div className="flex gap-2 items-center">
            <input
              type="text"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleCreate()
                if (e.key === 'Escape') setAddingDomain(false)
              }}
              placeholder="Skill set name..."
              autoFocus
              className="px-3 py-1.5 text-sm rounded-lg border border-border bg-canvas text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40 w-48"
            />
            <button onClick={handleCreate} className="px-3 py-1.5 text-sm rounded-lg bg-accent text-white">
              Add
            </button>
            <button onClick={() => setAddingDomain(false)} className="px-3 py-1.5 text-sm rounded-lg border border-border text-ink-secondary">
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setAddingDomain(true)}
            disabled={!employee}
            className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-accent text-white hover:bg-accent/90 disabled:opacity-40 transition-colors"
          >
            <Plus size={13} /> Add Skill Set
          </button>
        )}
      </div>

      {/* Loading */}
      {isPending && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {/* Domain cards */}
      {!isPending && categories && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat, i) => {
            const color = DOMAIN_COLORS[i % DOMAIN_COLORS.length]
            const domainSkills = skills?.filter(s => s.skill_set_id === cat.id) ?? []

            return (
              <div
                key={cat.id}
                className={`${color.bg} border ${color.border} rounded-xl p-5 flex flex-col gap-3 transition-shadow hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)]`}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  {editingId === cat.id ? (
                    <div className="flex items-center gap-1.5 flex-1">
                      <input
                        type="text"
                        value={editingName}
                        onChange={e => setEditingName(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') handleUpdate(cat.id)
                          if (e.key === 'Escape') setEditingId(null)
                        }}
                        autoFocus
                        className="flex-1 px-2 py-0.5 text-sm font-semibold rounded-lg border border-accent bg-white text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
                      />
                      <button onClick={() => handleUpdate(cat.id)} className="text-xs text-accent font-medium">Save</button>
                      <button onClick={() => setEditingId(null)} className="text-xs text-ink-muted">Cancel</button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${color.dot}`} />
                        <h3 className="font-semibold text-ink">{cat.name}</h3>
                      </div>
                      <div className="flex gap-0.5 shrink-0">
                        <button
                          onClick={() => { setEditingId(cat.id); setEditingName(cat.name) }}
                          className="p-1.5 rounded-lg text-ink-muted hover:text-accent hover:bg-white/60 transition-colors"
                          title="Rename skill set"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          onClick={() => handleDelete(cat.id, cat.name, domainSkills.length)}
                          className="p-1.5 rounded-lg text-ink-muted hover:text-danger hover:bg-white/60 transition-colors"
                          title="Delete skill set"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </>
                  )}
                </div>

                {/* Skill count */}
                <div>
                  <p className={`text-2xl font-bold ${color.accent}`}>{domainSkills.length}</p>
                  <p className="text-xs text-ink-secondary">
                    skill{domainSkills.length !== 1 ? 's' : ''} assigned
                  </p>
                </div>

                {/* Assigned skills */}
                {domainSkills.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {domainSkills.map(s => (
                      <span key={s.id} className="text-[11px] text-ink-secondary bg-white/60 border border-white/80 px-2 py-0.5 rounded-md flex items-center gap-1">
                        {s.name}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-ink-muted italic">No skills assigned yet.</p>
                )}

                {/* Assign existing skill */}
                {assigningToDomain === cat.id ? (
                  <div className="relative mt-1">
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={skillSearch}
                        onChange={e => { setSkillSearch(e.target.value);  }}
                        onKeyDown={e => {
                          if (e.key === 'Escape') { setAssigningToDomain(null); setSkillSearch('');  }
                        }}
                        placeholder="Type to search skills..."
                        autoFocus
                        className="flex-1 px-2 py-1 text-xs rounded-lg border border-border bg-white text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                      />
                      <button
                        onClick={() => { setAssigningToDomain(null); setSkillSearch('');  }}
                        className="px-2 py-1 text-xs rounded-lg border border-border text-ink-secondary"
                      >
                        Cancel
                      </button>
                    </div>
                    {skillSearch.trim() && (() => {
                      const q = skillSearch.toLowerCase()
                      const matches = (skills ?? [])
                        .filter(s => s.skill_set_id !== cat.id && s.name.toLowerCase().includes(q))
                        .sort((a, b) => a.name.localeCompare(b.name))
                        .slice(0, 8)
                      return matches.length > 0 ? (
                        <div className="absolute left-0 right-12 mt-1 bg-white border border-border rounded-lg shadow-lg z-10 overflow-hidden">
                          {matches.map(s => (
                            <button
                              key={s.id}
                              onClick={() => {
                                reassignSkill(
                                  { id: s.id, skillSetId: cat.id },
                                  { onSuccess: () => { setSkillSearch(''); setAssigningToDomain(null) } }
                                )
                              }}
                              className="w-full flex items-center justify-between px-3 py-2 text-xs hover:bg-canvas transition-colors text-left"
                            >
                              <span className="font-medium text-ink">{s.name}</span>
                              <span className="text-ink-muted">from {s.skill_set_name}</span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="absolute left-0 right-12 mt-1 bg-white border border-border rounded-lg shadow-lg z-10 px-3 py-2">
                          <span className="text-xs text-ink-muted">No matching skills found</span>
                        </div>
                      )
                    })()}
                  </div>
                ) : (
                  <button
                    onClick={() => { setAssigningToDomain(cat.id); setSkillSearch('');  }}
                    className={`inline-flex items-center gap-1 text-xs font-medium ${color.accent} hover:underline`}
                  >
                    <Plus size={11} /> Assign skill
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}

      {!isPending && (!categories || categories.length === 0) && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-4xl mb-3">🗂️</p>
          <p className="text-base font-semibold text-ink">No skill sets yet</p>
          <p className="text-sm text-ink-muted mt-1">Add your first skill set to start organizing skills.</p>
        </div>
      )}
    </div>
  )
}
