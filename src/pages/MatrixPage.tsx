import { useState, useMemo } from 'react'
import { Search } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { MatrixTable } from '../components/matrix/MatrixTable'
import { ProficiencyLegend } from '../components/matrix/ProficiencyLegend'
import { QuickInsightCard } from '../components/matrix/QuickInsightCard'
import { useMatrix } from '../hooks/useMatrix'
import { useRoles } from '../hooks/useRoles'
import { useUIStore } from '../store/uiStore'
import { useTeams } from '../hooks/useTeams'
import { useAuthEmployee } from '../hooks/useAuthEmployee'

export function MatrixPage() {
  const { selectedTeam, setSelectedTeam } = useUIStore()
  const { employee: authEmployee } = useAuthEmployee()
  const isAdmin = authEmployee?.org_role === 'owner' || authEmployee?.org_role === 'admin'
  const { data: rawData, isPending } = useMatrix(selectedTeam)
  const { data: roles } = useRoles()
  const { data: dbTeams } = useTeams()
  const [skillSearch, setSkillSearch] = useState('')

  // Build lookup: role_id → set of required skill_ids (via skill_set membership)
  const roleRequirements = useMemo(() => {
    if (!roles || !rawData) return new Map<string, Set<string>>()
    const map = new Map<string, Set<string>>()
    for (const role of roles) {
      const skillSetIds = new Set(role.skill_sets.map(rss => rss.skill_set_id))
      const skillIds = new Set(
        rawData.skills
          .filter(s => skillSetIds.has(s.skill_set_id))
          .map(s => s.id)
      )
      map.set(role.id, skillIds)
    }
    return map
  }, [roles, rawData])

  const data = useMemo(() => {
    if (!rawData) return rawData
    let filtered = rawData

    // Members only see their own row
    if (!isAdmin && authEmployee) {
      const myEmployees = filtered.employees.filter(e => e.id === authEmployee.id)
      filtered = { ...filtered, employees: myEmployees }
    }

    if (skillSearch.trim()) {
      const q = skillSearch.toLowerCase()
      const filteredSkills = filtered.skills.filter(s => s.name.toLowerCase().includes(q))
      if (filteredSkills.length !== filtered.skills.length) {
        const skillIds = new Set(filteredSkills.map(s => s.id))
        filtered = {
          ...filtered,
          skills: filteredSkills,
          teamAverage: Object.fromEntries(
            Object.entries(filtered.teamAverage).filter(([id]) => skillIds.has(id))
          ),
        }
      }
    }

    return filtered
  }, [rawData, skillSearch, isAdmin, authEmployee])

  function exportMatrix() {
    if (!data) return
    const header = ['Employee', 'Team', ...data.skills.map(s => s.name)]
    const rows = data.employees.map(emp => [
      emp.full_name,
      emp.team ?? '',
      ...data.skills.map(s => String(emp.assessments[s.id] ?? 0)),
    ])
    const csv = [header, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `matrix${selectedTeam ? `-${selectedTeam}` : ''}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink tracking-tight">Competency Matrix</h1>
          <p className="text-sm text-ink-secondary mt-1">Visualize skill distribution across the Engineering organization.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={skillSearch}
              onChange={e => setSkillSearch(e.target.value)}
              placeholder="Filter skills…"
              className="pl-8 pr-3 py-2 rounded-lg border border-border bg-canvas text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent w-44"
            />
          </div>
          {isAdmin && (
            <>
              <select
                value={selectedTeam ?? ''}
                onChange={e => setSelectedTeam(e.target.value || null)}
                className="bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-ink focus:outline-none focus:border-accent"
              >
                <option value="">All Teams</option>
                {dbTeams?.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
              </select>
              <Button variant="secondary" onClick={exportMatrix} disabled={isPending || !data}>Export Report</Button>
            </>
          )}
        </div>
      </div>

      {/* Matrix table */}
      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        <MatrixTable data={data} isPending={isPending} roleRequirements={roleRequirements} />
      </div>

      {/* Below table */}
      <div className="grid grid-cols-2 gap-5">
        <ProficiencyLegend />
        <QuickInsightCard />
      </div>
    </div>
  )
}
