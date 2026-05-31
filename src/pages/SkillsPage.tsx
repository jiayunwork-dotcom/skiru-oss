import { useState, useMemo } from 'react'
import { Plus, Trash2, Sparkles, Pencil, Star, FolderPlus } from 'lucide-react'
import { useAuthEmployee } from '../hooks/useAuthEmployee'
import { useSkills } from '../hooks/useSkills'
import { useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from '../hooks/useCategories'
import { useCreateSkill, useDeleteSkill, useUpdateSkill } from '../hooks/useSkillMutations'
import { useToggleFocusSkill } from '../hooks/useFocusSkills'
import { useSuggestSkills } from '../hooks/useSuggestSkills'
import { SkeletonCard } from '../components/ui/Skeleton'

export function SkillsPage() {
  const [addingSkillCatId, setAddingSkillCatId] = useState<string | null>(null)
  const [newSkillName, setNewSkillName] = useState('')

  const { employee } = useAuthEmployee()
  const { data: skills, isPending: skillsPending } = useSkills()
  const { data: categories } = useCategories()
  const { mutate: createSkill, isPending: creating } = useCreateSkill()
  const { mutate: deleteSkill } = useDeleteSkill()
  const { mutate: updateSkill } = useUpdateSkill()
  const { mutate: toggleFocus } = useToggleFocusSkill()
  const { mutate: createCategory } = useCreateCategory()
  const { mutate: updateCategory } = useUpdateCategory()
  const { mutate: deleteCategory } = useDeleteCategory()
  const { mutateAsync: suggestSkills, isPending: suggesting } = useSuggestSkills()
  const [suggestions, setSuggestions] = useState<{ catId: string; skills: string[] } | null>(null)
  const [editingSkill, setEditingSkill] = useState<{ id: string; name: string } | null>(null)
  const [editingCat, setEditingCat] = useState<{ id: string; name: string } | null>(null)
  const [addingCategory, setAddingCategory] = useState(false)
  const [newCatName, setNewCatName] = useState('')

  const skillsByCategory = useMemo(() => {
    if (!categories || !skills) return []
    return categories.map(cat => ({
      ...cat,
      skills: skills.filter(s => s.skill_set_id === cat.id),
    }))
  }, [categories, skills])

  function handleAddSkill(skillSetId: string) {
    if (!newSkillName.trim() || !employee) return
    createSkill(
      { orgId: employee.org_id, skillSetId, name: newSkillName.trim() },
      {
        onSuccess: () => {
          setNewSkillName('')
          setAddingSkillCatId(null)
        },
      }
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink tracking-tight">Skills</h1>
          <p className="text-sm text-ink-secondary mt-1">
            Manage skill categories and definitions for your organisation.
          </p>
        </div>
      </div>

      {/* Add Category */}
      {addingCategory ? (
        <div className="flex gap-2 items-center">
          <input
            type="text"
            value={newCatName}
            onChange={e => setNewCatName(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && newCatName.trim() && employee) {
                createCategory({ orgId: employee.org_id, name: newCatName.trim() })
                setNewCatName('')
                setAddingCategory(false)
              }
              if (e.key === 'Escape') setAddingCategory(false)
            }}
            placeholder="Category name…"
            autoFocus
            className="flex-1 max-w-xs px-3 py-1.5 text-sm rounded-lg border border-border bg-canvas text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
          />
          <button
            onClick={() => {
              if (newCatName.trim() && employee) {
                createCategory({ orgId: employee.org_id, name: newCatName.trim() })
                setNewCatName('')
                setAddingCategory(false)
              }
            }}
            className="px-3 py-1.5 text-sm rounded-lg bg-accent text-white disabled:opacity-50"
          >Add</button>
          <button onClick={() => setAddingCategory(false)} className="px-3 py-1.5 text-sm rounded-lg border border-border text-ink-secondary">Cancel</button>
        </div>
      ) : (
        <button
          onClick={() => setAddingCategory(true)}
          disabled={!employee}
          className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-border text-ink-secondary hover:bg-canvas disabled:opacity-40 transition-colors"
        >
          <FolderPlus size={13} /> Add Category
        </button>
      )}

      {/* Skills list */}
      <div className="space-y-4">
        {skillsPending && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        )}
        {!skillsPending && skillsByCategory.map(cat => (
          <div key={cat.id} className="bg-surface border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              {editingCat?.id === cat.id ? (
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={editingCat.name}
                    onChange={e => setEditingCat({ ...editingCat, name: e.target.value })}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && editingCat.name.trim()) {
                        updateCategory({ id: cat.id, name: editingCat.name.trim() })
                        setEditingCat(null)
                      }
                      if (e.key === 'Escape') setEditingCat(null)
                    }}
                    autoFocus
                    className="px-2 py-0.5 text-sm font-bold rounded-lg border border-accent bg-canvas text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
                  />
                  <button onClick={() => { if (editingCat.name.trim()) { updateCategory({ id: cat.id, name: editingCat.name.trim() }); setEditingCat(null) } }} className="text-sm text-accent">✓</button>
                  <button onClick={() => setEditingCat(null)} className="text-sm text-ink-muted">✕</button>
                </div>
              ) : (
                <div className="group/cat flex items-center gap-2">
                  <h3 className="text-sm font-bold text-ink">{cat.name}</h3>
                  <span className="text-xs text-ink-muted">({cat.skills.length})</span>
                  {employee && (
                    <>
                      <button
                        onClick={() => setEditingCat({ id: cat.id, name: cat.name })}
                        className="text-ink-muted hover:text-accent opacity-0 group-hover/cat:opacity-100 transition-opacity"
                      >
                        <Pencil size={12} />
                      </button>
                      <button
                        onClick={() => {
                          if (cat.skills.length > 0) {
                            alert('Delete all skills in this category first.')
                            return
                          }
                          if (window.confirm(`Delete category "${cat.name}"?`)) deleteCategory(cat.id)
                        }}
                        className="text-ink-muted hover:text-danger opacity-0 group-hover/cat:opacity-100 transition-opacity"
                      >
                        <Trash2 size={12} />
                      </button>
                    </>
                  )}
                </div>
              )}
              <div className="flex gap-1.5">
                <button
                  onClick={async () => {
                    const result = await suggestSkills({ skillSetId: cat.id, skillSetName: cat.name })
                    setSuggestions({ catId: cat.id, skills: result.skills })
                  }}
                  disabled={!employee || suggesting}
                  className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg border border-accent/30 text-accent hover:bg-accent/5 disabled:opacity-40 transition-colors"
                >
                  <Sparkles size={12} /> {suggesting && suggestions?.catId === cat.id ? 'Thinking…' : 'AI Suggest'}
                </button>
                <button
                  onClick={() => { setAddingSkillCatId(cat.id); setNewSkillName(''); setSuggestions(null) }}
                  disabled={!employee}
                  className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg border border-border text-ink-secondary hover:bg-canvas disabled:opacity-40 transition-colors"
                >
                  <Plus size={12} /> Add Skill
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {cat.skills.map(skill => (
                <div key={skill.id}>
                  {editingSkill?.id === skill.id ? (
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        value={editingSkill.name}
                        onChange={e => setEditingSkill({ ...editingSkill, name: e.target.value })}
                        onKeyDown={e => {
                          if (e.key === 'Enter' && editingSkill.name.trim()) {
                            updateSkill({ id: skill.id, name: editingSkill.name.trim() })
                            setEditingSkill(null)
                          }
                          if (e.key === 'Escape') setEditingSkill(null)
                        }}
                        autoFocus
                        className="px-2 py-0.5 text-xs rounded-lg border border-accent bg-canvas text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 w-28"
                      />
                      <button
                        onClick={() => {
                          if (editingSkill.name.trim()) {
                            updateSkill({ id: skill.id, name: editingSkill.name.trim() })
                            setEditingSkill(null)
                          }
                        }}
                        className="text-xs text-accent hover:text-accent/80"
                      >✓</button>
                      <button onClick={() => setEditingSkill(null)} className="text-xs text-ink-muted hover:text-ink">✕</button>
                    </div>
                  ) : (
                    <div className={`group flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs ${
                      skill.is_focus ? 'bg-accent/5 border-accent/30 text-accent' : 'bg-canvas border-border text-ink'
                    }`}>
                      {skill.is_focus && <Star size={10} className="fill-accent text-accent" />}
                      {skill.skill_type === 'general' && <span className="text-[9px] font-semibold uppercase text-ink-muted bg-ink-muted/10 px-1 rounded">GEN</span>}
                      {skill.name}
                      {employee && (
                        <>
                          <button
                            onClick={() => toggleFocus({ id: skill.id, isFocus: !skill.is_focus })}
                            className={`transition-opacity ${skill.is_focus ? 'text-accent' : 'text-ink-muted hover:text-accent opacity-0 group-hover:opacity-100'}`}
                            aria-label={`${skill.is_focus ? 'Unmark' : 'Mark'} ${skill.name} as focus`}
                            title={skill.is_focus ? 'Remove focus' : 'Mark as focus'}
                          >
                            <Star size={11} className={skill.is_focus ? 'fill-accent' : ''} />
                          </button>
                          <button
                            onClick={() => setEditingSkill({ id: skill.id, name: skill.name })}
                            className="text-ink-muted hover:text-accent opacity-0 group-hover:opacity-100 transition-opacity"
                            aria-label={`Edit ${skill.name}`}
                          >
                            <Pencil size={11} />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Delete skill "${skill.name}"?`)) deleteSkill(skill.id)
                            }}
                            className="text-ink-muted hover:text-danger opacity-0 group-hover:opacity-100 transition-opacity"
                            aria-label={`Delete ${skill.name}`}
                          >
                            <Trash2 size={11} />
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              ))}
              {cat.skills.length === 0 && (
                <p className="text-xs text-ink-muted">No skills yet.</p>
              )}
            </div>
            {suggestions?.catId === cat.id && suggestions.skills.length > 0 && (
              <div className="mt-3 pt-3 border-t border-border">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-accent mb-2">AI Suggestions — click to add</p>
                <div className="flex flex-wrap gap-1.5">
                  {suggestions.skills.map(name => (
                    <button
                      key={name}
                      onClick={() => {
                        if (!employee) return
                        createSkill(
                          { orgId: employee.org_id, skillSetId: cat.id, name },
                          { onSuccess: () => setSuggestions(prev => prev ? { ...prev, skills: prev.skills.filter(s => s !== name) } : null) }
                        )
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-dashed border-accent/40 text-xs text-accent hover:bg-accent/5 transition-colors"
                    >
                      <Plus size={10} /> {name}
                    </button>
                  ))}
                  <button
                    onClick={() => setSuggestions(null)}
                    className="px-2 py-1 rounded-full text-[10px] text-ink-muted hover:text-ink-secondary"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}
            {addingSkillCatId === cat.id && (
              <div className="flex gap-2 mt-3">
                <input
                  type="text"
                  value={newSkillName}
                  onChange={e => setNewSkillName(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleAddSkill(cat.id); if (e.key === 'Escape') setAddingSkillCatId(null) }}
                  placeholder="Skill name…"
                  autoFocus
                  className="flex-1 px-3 py-1.5 text-sm rounded-lg border border-border bg-canvas text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
                <button
                  onClick={() => handleAddSkill(cat.id)}
                  disabled={!newSkillName.trim() || creating}
                  className="px-3 py-1.5 text-sm rounded-lg bg-accent text-white disabled:opacity-50"
                >
                  {creating ? '…' : 'Add'}
                </button>
                <button
                  onClick={() => setAddingSkillCatId(null)}
                  className="px-3 py-1.5 text-sm rounded-lg border border-border text-ink-secondary hover:bg-canvas"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
