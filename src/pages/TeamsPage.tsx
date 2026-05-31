import { useState, useMemo } from 'react'
import { Plus, Users, AlertTriangle, TrendingUp, Pencil, Trash2, X, Check } from 'lucide-react'
import { useEmployees } from '../hooks/useEmployees'
import { useGapAnalysis } from '../hooks/useGapAnalysis'
import { useTeamSkillAverages } from '../hooks/useTeamSkillAverages'
import { useAuthEmployee } from '../hooks/useAuthEmployee'
import { useTeams, useCreateTeam, useRenameTeam, useDeleteTeam } from '../hooks/useTeams'
import { EmployeeCard } from '../components/employees/EmployeeCard'
import { TeamComparisonChart } from '../components/charts/TeamComparisonChart'
import { SkeletonCard } from '../components/ui/Skeleton'
import { EmptyState } from '../components/ui/EmptyState'
import { ProgressBar } from '../components/ui/ProgressBar'

export function TeamsPage() {
  const { data: employees, isPending: empLoading } = useEmployees()
  const { data: gaps, isPending: gapLoading } = useGapAnalysis()
  const { data: teamAverages } = useTeamSkillAverages()
  const { employee: authEmployee } = useAuthEmployee()
  const { data: dbTeams, isPending: teamsLoading } = useTeams()
  const { mutate: createTeam } = useCreateTeam()
  const { mutate: renameTeam } = useRenameTeam()
  const { mutate: deleteTeam } = useDeleteTeam()

  const [editingTeam, setEditingTeam] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [newTeamName, setNewTeamName] = useState('')

  const teams = useMemo(() => {
    if (!dbTeams || !employees) return []
    return dbTeams.map(t => {
      const members = employees.filter(e => e.team_id === t.id || e.team === t.name)
      return {
        ...t,
        members,
        avgCoverage: members.length > 0
          ? Math.round(members.reduce((s, e) => s + e.coverage_pct, 0) / members.length)
          : 0,
        criticalGaps: gaps?.filter(g =>
          g.available_count < g.required_count &&
          g.priority === 'critical' &&
          (g.team === t.name || g.team === null)
        ).length ?? 0,
      }
    })
  }, [dbTeams, employees, gaps])

  // Employees without a team
  const unassigned = useMemo(() => {
    if (!employees || !dbTeams) return []
    const teamNames = new Set(dbTeams.map(t => t.name))
    const teamIds = new Set(dbTeams.map(t => t.id))
    return employees.filter(e => !e.team_id || (!teamIds.has(e.team_id) && !teamNames.has(e.team ?? '')))
  }, [employees, dbTeams])

  const isPending = empLoading || gapLoading || teamsLoading

  function handleCreate() {
    const trimmed = newTeamName.trim()
    if (!trimmed || !authEmployee) return
    createTeam({ orgId: authEmployee.org_id, name: trimmed })
    setShowCreate(false)
    setNewTeamName('')
  }

  function handleRename(teamId: string) {
    const trimmed = editName.trim()
    if (!trimmed) { setEditingTeam(null); return }
    renameTeam({ id: teamId, name: trimmed })
    setEditingTeam(null)
  }

  function handleDelete(teamId: string, teamName: string) {
    if (!window.confirm(`Remove team "${teamName}"? Members will be unassigned.`)) return
    deleteTeam(teamId)
  }

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink tracking-tight">Teams</h1>
          <p className="text-sm text-ink-secondary mt-1">Skill coverage and composition by team.</p>
        </div>
        {authEmployee && (
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-colors"
          >
            <Plus size={15} /> New Team
          </button>
        )}
      </div>

      {showCreate && (
        <div className="flex items-center gap-2 bg-surface border border-accent/30 rounded-xl p-4">
          <input
            type="text"
            value={newTeamName}
            onChange={e => setNewTeamName(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleCreate(); if (e.key === 'Escape') setShowCreate(false) }}
            placeholder="Team name…"
            autoFocus
            className="flex-1 px-3 py-2 rounded-lg border border-border bg-canvas text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
          />
          <button onClick={handleCreate} disabled={!newTeamName.trim()} className="px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium disabled:opacity-50">
            Create
          </button>
          <button onClick={() => { setShowCreate(false); setNewTeamName('') }} className="px-3 py-2 rounded-lg border border-border text-sm text-ink-secondary hover:bg-canvas">
            Cancel
          </button>
        </div>
      )}

      {isPending && (
        <div className="grid grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {!isPending && teams.length === 0 && (
        <EmptyState title="No teams yet" description="Create a team and assign employees to see team breakdowns." />
      )}

      {!isPending && teams.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {teams.map(team => (
              <div key={team.id} className="bg-surface border border-border rounded-xl p-5">
                <div className="flex items-start justify-between mb-3">
                  {editingTeam === team.id ? (
                    <div className="flex items-center gap-1.5 flex-1 mr-2">
                      <input
                        type="text"
                        value={editName}
                        onChange={e => setEditName(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') handleRename(team.id); if (e.key === 'Escape') setEditingTeam(null) }}
                        autoFocus
                        className="flex-1 px-2 py-1 text-sm rounded border border-accent bg-canvas text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
                      />
                      <button onClick={() => handleRename(team.id)} className="p-1 text-success hover:bg-success/10 rounded"><Check size={14} /></button>
                      <button onClick={() => setEditingTeam(null)} className="p-1 text-ink-muted hover:bg-canvas rounded"><X size={14} /></button>
                    </div>
                  ) : (
                    <p className="text-sm font-bold text-ink">{team.name}</p>
                  )}
                  <div className="flex items-center gap-1 shrink-0">
                    {team.criticalGaps > 0 && (
                      <span className="flex items-center gap-1 text-xs text-danger font-medium mr-1">
                        <AlertTriangle size={12} /> {team.criticalGaps}
                      </span>
                    )}
                    {authEmployee && editingTeam !== team.id && (
                      <>
                        <button onClick={() => { setEditingTeam(team.id); setEditName(team.name) }} className="p-1 rounded text-ink-muted hover:text-accent hover:bg-accent/10 transition-colors" title="Rename team">
                          <Pencil size={13} />
                        </button>
                        <button onClick={() => handleDelete(team.id, team.name)} className="p-1 rounded text-ink-muted hover:text-danger hover:bg-danger/10 transition-colors" title="Delete team">
                          <Trash2 size={13} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-ink-secondary mb-3">
                  <Users size={12} />
                  {team.members.length} member{team.members.length !== 1 ? 's' : ''}
                </div>
                <div className="flex items-center gap-2">
                  <ProgressBar value={team.avgCoverage} height={6} className="flex-1" />
                  <span className="text-xs font-semibold text-ink w-8">{team.avgCoverage}%</span>
                </div>
              </div>
            ))}
          </div>

          {teamAverages && teamAverages.length > 1 && (
            <TeamComparisonChart teams={teamAverages} />
          )}

          {teams.map(team => (
            <div key={team.id} className="space-y-4">
              <div className="flex items-center gap-4 border-b border-border pb-2">
                <h2 className="text-base font-bold text-ink">{team.name}</h2>
                <span className="flex items-center gap-1.5 text-sm text-ink-secondary"><Users size={14} /> {team.members.length}</span>
                <span className="flex items-center gap-1.5 text-sm text-accent"><TrendingUp size={14} /> {team.avgCoverage}% avg coverage</span>
                {team.criticalGaps > 0 && (
                  <span className="flex items-center gap-1.5 text-sm text-danger">
                    <AlertTriangle size={14} /> {team.criticalGaps} critical gap{team.criticalGaps !== 1 ? 's' : ''}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {team.members.map(emp => <EmployeeCard key={emp.id} employee={emp} />)}
              </div>
              {team.members.length === 0 && (
                <p className="text-xs text-ink-muted px-1">No members assigned yet.</p>
              )}
            </div>
          ))}

          {unassigned.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 border-b border-border pb-2">
                <h2 className="text-base font-bold text-ink-muted">Unassigned</h2>
                <span className="flex items-center gap-1.5 text-sm text-ink-muted"><Users size={14} /> {unassigned.length}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {unassigned.map(emp => <EmployeeCard key={emp.id} employee={emp} />)}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
