import { useState, useRef, useEffect } from 'react'
import { Search, Bell, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Avatar } from '../ui/Avatar'
import { OrgSwitcher } from './OrgSwitcher'
import { useAuthEmployee } from '../../hooks/useAuthEmployee'
import { useEmployees } from '../../hooks/useEmployees'
import { useSkills } from '../../hooks/useSkills'
import { useT } from '../../lib/i18n'

export function TopBar() {
  const { employee } = useAuthEmployee()
  const navigate = useNavigate()
  const t = useT()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const { data: employees } = useEmployees()
  const { data: skills } = useSkills()

  const q = query.trim().toLowerCase()
  const matchedEmployees = q
    ? (employees ?? []).filter(e =>
        e.full_name.toLowerCase().includes(q) ||
        (e.role ?? '').toLowerCase().includes(q) ||
        (e.team ?? '').toLowerCase().includes(q)
      ).slice(0, 4)
    : []
  const matchedSkills = q
    ? (skills ?? []).filter(s => s.name.toLowerCase().includes(q)).slice(0, 4)
    : []
  const hasResults = matchedEmployees.length > 0 || matchedSkills.length > 0

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function handleSelect(path: string) {
    navigate(path)
    setQuery('')
    setOpen(false)
  }

  return (
    <header className="h-14 bg-surface border-b border-border flex items-center px-6 gap-4 sticky top-0 z-10">
      <div className="flex-1 relative max-w-sm" ref={containerRef}>
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true) }}
          onFocus={() => q && setOpen(true)}
          placeholder={t('common.search')}
          className="w-full bg-canvas border border-border rounded-lg pl-8 pr-8 py-1.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent"
        />
        {query && (
          <button
            onClick={() => { setQuery(''); setOpen(false) }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
          >
            <X size={13} />
          </button>
        )}

        {open && q && hasResults && (
          <div className="absolute top-full mt-1 w-full bg-surface border border-border rounded-xl shadow-lg overflow-hidden z-20">
            {matchedEmployees.length > 0 && (
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-ink-muted px-3 pt-2 pb-1">Employees</p>
                {matchedEmployees.map(emp => (
                  <button
                    key={emp.id}
                    onClick={() => handleSelect(`/employees/${emp.id}`)}
                    className="w-full flex items-center gap-3 px-3 py-2 hover:bg-canvas text-left transition-colors"
                  >
                    <Avatar name={emp.full_name} color={emp.avatar_color} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink truncate">{emp.full_name}</p>
                      <p className="text-xs text-ink-muted truncate">{emp.role}{emp.team ? ` · ${emp.team}` : ''}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
            {matchedSkills.length > 0 && (
              <div className={matchedEmployees.length > 0 ? 'border-t border-border' : ''}>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-ink-muted px-3 pt-2 pb-1">Skills</p>
                {matchedSkills.map(skill => (
                  <button
                    key={skill.id}
                    onClick={() => handleSelect('/matrix')}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-canvas text-left transition-colors"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink truncate">{skill.name}</p>
                      <p className="text-xs text-ink-muted truncate">{skill.skill_set_name}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        {open && q && !hasResults && (
          <div className="absolute top-full mt-1 w-full bg-surface border border-border rounded-xl shadow-lg p-3 z-20">
            <p className="text-sm text-ink-muted text-center">No results for "{query}"</p>
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-4">
      <OrgSwitcher />
      <button className="p-2 rounded-lg hover:bg-canvas text-ink-muted hover:text-ink transition-colors">
        <Bell size={18} />
      </button>
      {employee && (
        <button
          onClick={() => navigate(`/employees/${employee.id}`)}
          className="rounded-full hover:ring-2 hover:ring-accent/40 transition-shadow"
        >
          <Avatar name={employee.full_name} color={employee.avatar_color} size="sm" />
        </button>
      )}
      </div>
    </header>
  )
}
