import { useState, useMemo } from 'react'
import { useEmployees } from '../hooks/useEmployees'
import { useGapAnalysis } from '../hooks/useGapAnalysis'
import { useCategoryStrength } from '../hooks/useCategoryStrength'
import { useSkills } from '../hooks/useSkills'
import { useTeamSkillAverages } from '../hooks/useTeamSkillAverages'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { ProgressBar } from '../components/ui/ProgressBar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { TeamComparisonChart } from '../components/charts/TeamComparisonChart'
import { Download, BarChart2, TrendingUp, Users } from 'lucide-react'
import { useAuthEmployee } from '../hooks/useAuthEmployee'

function priorityVariant(p: string): 'danger' | 'warning' | 'default' | 'muted' {
  if (p === 'critical') return 'danger'
  if (p === 'high') return 'warning'
  if (p === 'medium') return 'default'
  return 'muted'
}

type ReportTab = 'overview' | 'teams' | 'development'

export function ReportsPage() {
  const [tab, setTab] = useState<ReportTab>('overview')
  const { employee: authEmployee } = useAuthEmployee()
  const isAdmin = authEmployee?.org_role === 'owner' || authEmployee?.org_role === 'admin'
  const { data: allEmployees } = useEmployees()
  const { data: gaps } = useGapAnalysis()
  const { data: categories } = useCategoryStrength()
  const { data: skills } = useSkills()
  const { data: teamAverages } = useTeamSkillAverages()
  const { data: assessments } = useQuery({
    queryKey: ['all_assessments_levels'],
    queryFn: async () => {
      const { data, error } = await supabase.from('assessments').select('level')
      if (error) throw error
      return data as { level: number }[]
    },
  })

  const proficiencyDist = useMemo(() => {
    if (!assessments) return [0, 0, 0, 0, 0]
    const counts = [0, 0, 0, 0, 0]
    for (const a of assessments) counts[a.level]++
    return counts
  }, [assessments])

  // Members only see their own data
  const employees = isAdmin
    ? allEmployees
    : allEmployees?.filter(e => e.id === authEmployee?.id)

  const activeGaps = gaps?.filter(g => g.available_count < g.required_count) ?? []
  const avgCoverage = employees?.length
    ? Math.round(employees.reduce((s, e) => s + e.coverage_pct, 0) / employees.length)
    : 0

  function sanitizeCSVCell(value: string): string {
    const escaped = value.replace(/"/g, '""')
    return /^[=+\-@\t\r]/.test(escaped) ? `"'${escaped}"` : `"${escaped}"`
  }

  function exportCSV() {
    if (!employees) return
    const rows = [
      ['Name', 'Role', 'Team', 'Coverage %'],
      ...employees.map(e => [e.full_name, e.role ?? '', e.team ?? '', String(e.coverage_pct)]),
    ]
    const csv = rows.map(r => r.map(sanitizeCSVCell).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'skiru-report.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink tracking-tight">Reports</h1>
          <p className="text-sm text-ink-secondary mt-1">Organisation-wide talent and skill analytics.</p>
        </div>
        {isAdmin && (
          <Button onClick={exportCSV} variant="secondary">
            <Download size={15} />
            Export CSV
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border">
        {([
          { key: 'overview', label: 'Overview', icon: BarChart2 },
          ...(isAdmin ? [{ key: 'teams' as const, label: 'Team Comparison', icon: Users }] : []),
          { key: 'development', label: 'Development', icon: TrendingUp },
        ] as const).map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px ${
              tab === key
                ? 'border-accent text-accent'
                : 'border-transparent text-ink-secondary hover:text-ink'
            }`}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      {/* Org summary */}
      {tab === 'overview' && <>
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Employees', value: employees?.length ?? 0 },
          { label: 'Tracked Skills', value: skills?.length ?? 0 },
          { label: 'Avg Coverage', value: `${avgCoverage}%` },
          { label: 'Active Gaps', value: activeGaps.length },
        ].map(stat => (
          <div key={stat.label} className="bg-surface border border-border rounded-xl p-5">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-ink-muted mb-1">{stat.label}</p>
            <p className="text-2xl font-bold text-ink">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Category strength */}
      <div className="bg-surface border border-border rounded-xl p-6">
        <h2 className="text-base font-bold text-ink mb-4">Skill Set Strength</h2>
        <div className="space-y-3">
          {categories?.map(cat => (
            <div key={cat.skill_set_id} className="flex items-center gap-4">
              <span className="text-sm text-ink w-48 truncate">{cat.name}</span>
              <div className="flex-1">
                <ProgressBar value={cat.strength_pct} height={8} />
              </div>
              <span className="text-sm font-semibold text-ink w-12 text-right">{cat.strength_pct}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Active gaps (admin only) */}
      {isAdmin && activeGaps.length > 0 && (
        <div className="bg-surface border border-border rounded-xl p-6">
          <h2 className="text-base font-bold text-ink mb-4">Active Skill Gaps ({activeGaps.length})</h2>
          <div className="space-y-2">
            {activeGaps.map(gap => (
              <div key={gap.requirement_id} className="flex items-center gap-3 py-2 border-b border-border last:border-0">
                <Badge variant={priorityVariant(gap.priority)} className="capitalize">{gap.priority}</Badge>
                <span className="text-sm text-ink flex-1">{gap.skill_name}</span>
                {gap.team && <span className="text-xs text-ink-muted bg-canvas px-2 py-0.5 rounded">{gap.team}</span>}
                <span className="text-xs text-ink-secondary whitespace-nowrap">
                  {gap.available_count}/{gap.required_count} qualified
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Employee coverage table */}
      <div className="bg-surface border border-border rounded-xl p-6">
        <h2 className="text-base font-bold text-ink mb-4">Employee Coverage</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wide text-ink-muted">
              <th className="pb-3 font-semibold">Name</th>
              <th className="pb-3 font-semibold">Role</th>
              <th className="pb-3 font-semibold">Team</th>
              <th className="pb-3 font-semibold w-36">Coverage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {employees?.map(emp => (
              <tr key={emp.id}>
                <td className="py-2.5 font-medium text-ink">{emp.full_name}</td>
                <td className="py-2.5 text-ink-secondary">{emp.role ?? '—'}</td>
                <td className="py-2.5 text-ink-secondary">{emp.team ?? '—'}</td>
                <td className="py-2.5">
                  <div className="flex items-center gap-2">
                    <ProgressBar value={emp.coverage_pct} height={6} className="flex-1" />
                    <span className="text-xs font-semibold text-ink w-8">{emp.coverage_pct}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </>}

      {/* Teams tab — team comparison by category */}
      {tab === 'teams' && (
        <div className="space-y-6">
          {!teamAverages || teamAverages.length === 0 ? (
            <p className="text-sm text-ink-muted">No team data available.</p>
          ) : (
            <>
              {/* Radar chart */}
              <TeamComparisonChart teams={teamAverages} />

              {/* Detailed table */}
              <div className="bg-surface border border-border rounded-xl p-6">
                <h2 className="text-base font-bold text-ink mb-4">Detailed Breakdown</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-[11px] uppercase tracking-wide text-ink-muted border-b border-border">
                        <th className="pb-3 pr-4 font-semibold">Team</th>
                        {teamAverages[0]?.categoryScores.map(cs => (
                          <th key={cs.category} className="pb-3 px-2 font-semibold text-center">{cs.category}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {teamAverages.map(team => (
                        <tr key={team.name} className="hover:bg-canvas/30 transition-colors">
                          <td className="py-3 pr-4 font-semibold text-ink">{team.name}</td>
                          {team.categoryScores.map(cs => {
                            const pct = (cs.avg / 4) * 100
                            return (
                              <td key={cs.category} className="py-3 px-2 text-center">
                                <div className="flex flex-col items-center gap-1.5">
                                  <div className="w-20">
                                    <ProgressBar value={pct} height={8} />
                                  </div>
                                  <span className="text-xs font-bold text-ink">{cs.avg.toFixed(1)}<span className="text-ink-muted font-normal">/4</span></span>
                                </div>
                              </td>
                            )
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* Proficiency distribution — how many assessments at each level */}
          {assessments && assessments.length > 0 && (
            <div className="bg-surface border border-border rounded-xl p-6">
              <h2 className="text-base font-bold text-ink mb-4">Proficiency Distribution</h2>
              <p className="text-xs text-ink-muted mb-5">Total assessments at each proficiency level across all skills.</p>
              <div className="grid grid-cols-5 gap-4">
                {[0, 1, 2, 3, 4].map(level => {
                  const labels = ['No Proficiency', 'Beginner', 'Intermediate', 'Advanced', 'Expert']
                  const colors = ['bg-ink-muted/10 border-ink-muted/20', 'bg-danger/10 border-danger/20', 'bg-warning/10 border-warning/20', 'bg-accent/10 border-accent/20', 'bg-success/10 border-success/20']
                  const textColors = ['text-ink-muted', 'text-danger', 'text-warning', 'text-accent', 'text-success']
                  const total = assessments.length
                  const pct = total > 0 ? Math.round((proficiencyDist[level] / total) * 100) : 0
                  return (
                    <div key={level} className={`${colors[level]} border rounded-xl p-4 text-center`}>
                      <p className={`text-3xl font-bold ${textColors[level]}`}>{proficiencyDist[level]}</p>
                      <p className="text-xs font-semibold text-ink-secondary mt-1">{labels[level]}</p>
                      <div className="mt-3 w-full bg-white/50 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${level === 0 ? 'bg-ink-muted' : level === 1 ? 'bg-danger' : level === 2 ? 'bg-warning' : level === 3 ? 'bg-accent' : 'bg-success'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-ink-muted mt-1">{pct}%</p>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Development tab — rounds history & focus skills */}
      {tab === 'development' && (
        <div className="space-y-6">
          {/* Focus skills */}
          {skills && (
            <div className="bg-surface border border-border rounded-xl p-6">
              <h2 className="text-base font-bold text-ink mb-4">Focus Skills</h2>
              {(() => {
                const focusSkills = skills.filter(s => s.is_focus)
                if (focusSkills.length === 0) return (
                  <p className="text-sm text-ink-muted">No focus skills set. Mark skills as focus on the Skills page.</p>
                )
                return (
                  <div className="flex flex-wrap gap-2">
                    {focusSkills.map(s => (
                      <span key={s.id} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent/10 border border-accent/30 text-xs font-semibold text-accent">
                        ★ {s.name}
                        <span className="text-accent/50">({s.skill_set_name})</span>
                      </span>
                    ))}
                  </div>
                )
              })()}
            </div>
          )}

        </div>
      )}
    </div>
  )
}
