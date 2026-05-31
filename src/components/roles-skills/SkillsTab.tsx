import { useState, useMemo } from 'react'
import { Plus, Trash2, Pencil, Search, ArrowUp, ArrowDown, ArrowUpDown } from 'lucide-react'
import { useAuthEmployee } from '../../hooks/useAuthEmployee'
import { useSkills } from '../../hooks/useSkills'
import { useCategories } from '../../hooks/useCategories'
import { useCreateSkill, useDeleteSkill, useUpdateSkill } from '../../hooks/useSkillMutations'
import { SkeletonCard } from '../ui/Skeleton'

export function SkillsTab() {
  const [search, setSearch] = useState('')
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [newDomainId, setNewDomainId] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editDesc, setEditDesc] = useState('')
  const [sortBy, setSortBy] = useState<'name' | 'description' | 'domain'>('name')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  const { employee } = useAuthEmployee()
  const { data: skills, isPending } = useSkills()
  const { data: categories } = useCategories()
  const { mutate: createSkill, isPending: creating } = useCreateSkill()
  const { mutate: deleteSkill } = useDeleteSkill()
  const { mutate: updateSkill } = useUpdateSkill()

  function toggleSort(col: typeof sortBy) {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortBy(col); setSortDir('asc') }
  }

  const filtered = useMemo(() => {
    if (!skills) return []
    let result = skills
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(s =>
        s.name.toLowerCase().includes(q) ||
        (s.description?.toLowerCase().includes(q))
      )
    }
    const dir = sortDir === 'asc' ? 1 : -1
    return [...result].sort((a, b) => {
      const valA = sortBy === 'name' ? a.name : sortBy === 'description' ? (a.description ?? '') : a.skill_set_name
      const valB = sortBy === 'name' ? b.name : sortBy === 'description' ? (b.description ?? '') : b.skill_set_name
      return valA.localeCompare(valB) * dir
    })
  }, [skills, search, sortBy, sortDir])

  function handleCreate() {
    if (!newName.trim() || !newDomainId || !employee) return
    createSkill(
      { orgId: employee.org_id, skillSetId: newDomainId, name: newName.trim(), description: newDesc.trim() || undefined },
      {
        onSuccess: () => {
          setNewName('')
          setNewDesc('')
          setNewDomainId('')
          setAdding(false)
        },
      }
    )
  }

  function startEdit(skill: { id: string; name: string; description: string | null }) {
    setEditingId(skill.id)
    setEditName(skill.name)
    setEditDesc(skill.description ?? '')
  }

  function saveEdit(id: string) {
    if (!editName.trim()) return
    updateSkill({ id, name: editName.trim(), description: editDesc.trim() || undefined })
    setEditingId(null)
  }

  return (
    <div className="space-y-4">
      {/* Intro + Actions */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search skills..."
            className="w-full pl-8 pr-3 py-1.5 text-sm rounded-lg border border-border bg-canvas text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
          />
        </div>
        <button
          onClick={() => { setAdding(true); setNewDomainId(categories?.[0]?.id ?? '') }}
          disabled={!employee || !categories?.length}
          className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-accent text-white hover:bg-accent/90 disabled:opacity-40 transition-colors"
        >
          <Plus size={13} /> Add Skill
        </button>
      </div>

      {/* Add skill form */}
      {adding && (
        <div className="bg-surface border border-accent/20 rounded-xl p-4 space-y-3">
          <div className="grid grid-cols-[1fr_1fr_auto] gap-3">
            <input
              type="text"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="Skill name..."
              autoFocus
              className="px-3 py-2 text-sm rounded-lg border border-border bg-canvas text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
            />
            <select
              value={newDomainId}
              onChange={e => setNewDomainId(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-border bg-canvas text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
            >
              <option value="">Assign to skill set...</option>
              {categories?.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <div className="flex gap-2">
              <button
                onClick={handleCreate}
                disabled={!newName.trim() || !newDomainId || creating}
                className="px-3 py-2 text-sm rounded-lg bg-accent text-white disabled:opacity-50"
              >
                {creating ? '...' : 'Add'}
              </button>
              <button
                onClick={() => setAdding(false)}
                className="px-3 py-2 text-sm rounded-lg border border-border text-ink-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
          <input
            type="text"
            value={newDesc}
            onChange={e => setNewDesc(e.target.value)}
            placeholder="Description (optional)..."
            onKeyDown={e => { if (e.key === 'Enter') handleCreate() }}
            className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-canvas text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
          />
        </div>
      )}

      {/* Loading */}
      {isPending && (
        <div className="space-y-2">
          {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {/* Empty */}
      {!isPending && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-4xl mb-3">📝</p>
          <p className="text-base font-semibold text-ink">{search ? 'No matching skills' : 'No skills yet'}</p>
          <p className="text-sm text-ink-muted mt-1">
            {search ? 'Try a different search term.' : 'Add your first skill to get started.'}
          </p>
        </div>
      )}

      {/* Skills table */}
      {!isPending && filtered.length > 0 && (
        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          <table className="w-full table-fixed">
            <colgroup>
              <col className="w-[180px]" />
              <col />
              <col className="w-[260px]" />
              <col className="w-[64px]" />
            </colgroup>
            <thead>
              <tr className="border-b border-border bg-canvas/50">
                <SortHeader label="Skill" column="name" sortBy={sortBy} sortDir={sortDir} onSort={toggleSort} />
                <SortHeader label="Description" column="description" sortBy={sortBy} sortDir={sortDir} onSort={toggleSort} />
                <SortHeader label="Skill Set" column="domain" sortBy={sortBy} sortDir={sortDir} onSort={toggleSort} />
                <th className="px-3 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map(skill => (
                <tr key={skill.id} className="border-b border-border last:border-0 group hover:bg-canvas/30 transition-colors">
                  {editingId === skill.id ? (
                    <>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={editName}
                          onChange={e => setEditName(e.target.value)}
                          onKeyDown={e => { if (e.key === 'Enter') saveEdit(skill.id); if (e.key === 'Escape') setEditingId(null) }}
                          autoFocus
                          className="w-full px-2 py-1 text-sm rounded-lg border border-accent bg-canvas text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={editDesc}
                          onChange={e => setEditDesc(e.target.value)}
                          onKeyDown={e => { if (e.key === 'Enter') saveEdit(skill.id); if (e.key === 'Escape') setEditingId(null) }}
                          placeholder="Description..."
                          className="w-full px-2 py-1 text-sm rounded-lg border border-border bg-canvas text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-ink-muted">{skill.skill_set_name}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button onClick={() => saveEdit(skill.id)} className="text-xs text-accent font-medium">Save</button>
                          <button onClick={() => setEditingId(null)} className="text-xs text-ink-muted">Cancel</button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-4 py-3">
                        <span className="text-sm font-medium text-ink truncate block">{skill.name}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-ink-secondary truncate block">{skill.description || <span className="text-ink-muted italic">No description</span>}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-ink-muted bg-canvas px-2 py-0.5 rounded-full border border-border">{skill.skill_set_name}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => startEdit(skill)}
                            className="p-1 rounded text-ink-muted hover:text-accent transition-colors"
                            title="Edit skill"
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            onClick={() => { if (window.confirm(`Delete "${skill.name}"?`)) deleteSkill(skill.id) }}
                            className="p-1 rounded text-ink-muted hover:text-danger transition-colors"
                            title="Delete skill"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!isPending && skills && (
        <p className="text-xs text-ink-muted text-right">{skills.length} skill{skills.length !== 1 ? 's' : ''} total</p>
      )}
    </div>
  )
}

/* ── Sortable column header ──────────────────────────────────────── */

type SortCol = 'name' | 'description' | 'domain'

function SortHeader({ label, column, sortBy, sortDir, onSort }: {
  label: string
  column: SortCol
  sortBy: SortCol
  sortDir: 'asc' | 'desc'
  onSort: (col: SortCol) => void
}) {
  const active = sortBy === column
  return (
    <th
      onClick={() => onSort(column)}
      className="text-left text-[10px] font-semibold uppercase tracking-wide text-ink-muted px-4 py-3 cursor-pointer select-none hover:text-ink transition-colors"
    >
      <span className="inline-flex items-center gap-1">
        {label}
        {active ? (
          sortDir === 'asc' ? <ArrowUp size={11} className="text-accent" /> : <ArrowDown size={11} className="text-accent" />
        ) : (
          <ArrowUpDown size={11} className="opacity-30" />
        )}
      </span>
    </th>
  )
}
