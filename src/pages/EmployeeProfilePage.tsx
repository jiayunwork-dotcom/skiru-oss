import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Pencil, Trash2, Sparkles, Eye } from 'lucide-react'
import { useEmployee } from '../hooks/useEmployee'
import { useUpsertAssessment } from '../hooks/useUpsertAssessment'
import { usePublishAssessments } from '../hooks/usePublishAssessments'
import { Button } from '../components/ui/Button'
import { useDeleteEmployee } from '../hooks/useEmployeeMutations'
import { useAuthEmployee } from '../hooks/useAuthEmployee'
import { useEmployeeSummary, type EmployeeSummary } from '../hooks/useEmployeeSummary'
import { ProfileHeader } from '../components/employees/ProfileHeader'
import { SkillCategoryCard } from '../components/employees/SkillCategoryCard'
import { DevelopmentPlan } from '../components/employees/DevelopmentPlan'
import { SkillRadarChart } from '../components/charts/SkillRadarChart'
import { CertificateList } from '../components/certificates/CertificateList'
import { SkeletonCard } from '../components/ui/Skeleton'
import { EditEmployeeModal } from '../components/employees/EditEmployeeModal'
import { EmployeeActivityLog } from '../components/employees/EmployeeActivityLog'
import type { ProficiencyLevel } from '../lib/types'

export function EmployeeProfilePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [summary, setSummary] = useState<EmployeeSummary | null>(null)
  const { mutateAsync: generateSummary, isPending: summaryLoading } = useEmployeeSummary()
  const { data, isPending, error } = useEmployee(id ?? '')
  const { mutate: upsertAssessment } = useUpsertAssessment(id ?? '')
  const { mutate: publishAssessments, isPending: publishing } = usePublishAssessments(id ?? '')
  const { mutate: deleteEmployee } = useDeleteEmployee()
  const { employee: authEmp } = useAuthEmployee()

  if (!id) return <p className="text-danger text-sm">Invalid employee ID.</p>

  function handleDelete() {
    if (!data) return
    if (!window.confirm(`Delete ${data.employee.full_name}? This cannot be undone.`)) return
    deleteEmployee(id!, { onSuccess: () => navigate('/employees') })
  }

  if (isPending) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
      </div>
    )
  }

  if (error || !data) {
    return <p className="text-danger text-sm">Failed to load employee.</p>
  }

  const { employee, skillSets: allSkillSets, coveragePct, role, roleGaps, hasManagerAssessments, hasAllManagerAssessments, hasUnpublishedManagerAssessments, hasPeerAssessments, isSubordinate } = data

  // If no role assigned, only show general skills. With a role, show all.
  const roleSkillSetIds = role ? new Set(role.skill_sets.map(rss => rss.skill_set_id)) : null
  const skillSets = allSkillSets.map(set => ({
    ...set,
    skills: set.skills.filter((s: { skill_type?: string }) => {
      if (employee.role_id && role) {
        // Has role: show general skills + skills in required skill sets
        return s.skill_type === 'general' || roleSkillSetIds!.has((set as { id: string }).id)
      }
      // No role: only general skills
      return s.skill_type === 'general'
    }),
  }))

  const allSkills = skillSets.flatMap(c => c.skills)
  const expertCount = allSkills.filter(s => s.level === 4).length
  const gapCount = allSkills.filter(s => s.level <= 1).length

  const isSelf = authEmp?.id === employee.id
  const isManager = authEmp?.is_manager ?? false
  const isOrgAdmin = authEmp?.org_role === 'owner' || authEmp?.org_role === 'admin'
  const canSelfRate = isSelf
  const canManagerRate = isManager && !isSelf && (isOrgAdmin || isSubordinate)
  const canPeerRate = !isSelf && !canManagerRate && !!authEmp

  function handleRate(skillId: string, level: ProficiencyLevel, oldLevel: ProficiencyLevel) {
    upsertAssessment({
      employee_id: employee.id,
      org_id: employee.org_id,
      skill_id: skillId,
      level,
      old_level: oldLevel,
      assessment_type: 'self',
    })
  }

  function handleManagerRate(skillId: string, level: ProficiencyLevel, oldLevel: ProficiencyLevel) {
    upsertAssessment({
      employee_id: employee.id,
      org_id: employee.org_id,
      skill_id: skillId,
      level,
      old_level: oldLevel,
      assessment_type: 'manager',
    })
  }

  function handlePeerRate(skillId: string, level: ProficiencyLevel, oldLevel: ProficiencyLevel) {
    upsertAssessment({
      employee_id: employee.id,
      org_id: employee.org_id,
      skill_id: skillId,
      level,
      old_level: oldLevel,
      assessment_type: 'peer',
    })
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Link to="/employees" className="inline-flex items-center gap-1.5 text-sm text-accent hover:underline">
          <ArrowLeft size={14} /> Back to Employees
        </Link>
        <div className="flex gap-2">
          <button
            onClick={async () => {
              const result = await generateSummary(employee.id)
              setSummary(result)
            }}
            disabled={summaryLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg border border-accent/30 text-accent hover:bg-accent/5 transition-colors disabled:opacity-50"
          >
            <Sparkles size={13} /> {summaryLoading ? 'Generating…' : 'AI Summary'}
          </button>
          <button
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg border border-border text-ink-secondary hover:bg-canvas transition-colors"
          >
            <Pencil size={13} /> Edit
          </button>
          <button
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg border border-danger/30 text-danger hover:bg-danger/10 transition-colors"
          >
            <Trash2 size={13} /> Delete
          </button>
        </div>
      </div>

      {editing && <EditEmployeeModal employee={employee} onClose={() => setEditing(false)} />}

      <ProfileHeader
        employee={employee}
        coveragePct={coveragePct}
        expertCount={expertCount}
        totalSkills={allSkills.length}
        gapCount={gapCount}
      />

      {summary && (
        <div className="bg-gradient-to-br from-accent/5 to-accent/10 border border-accent/20 rounded-xl p-5 animate-fade-in">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles size={15} className="text-accent" />
              <h3 className="text-sm font-bold text-accent">AI Skill Summary</h3>
            </div>
            <button onClick={() => setSummary(null)} className="text-xs text-ink-muted hover:text-ink-secondary">Dismiss</button>
          </div>
          <p className="text-sm font-semibold text-ink mb-3">{summary.headline}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <p className="font-semibold text-success mb-1.5">Strengths</p>
              <ul className="space-y-1 text-ink-secondary">
                {summary.strengths.map((s, i) => <li key={i} className="flex gap-1.5"><span className="text-success shrink-0">+</span> {s}</li>)}
              </ul>
            </div>
            <div>
              <p className="font-semibold text-warning mb-1.5">Growth Areas</p>
              <ul className="space-y-1 text-ink-secondary">
                {summary.growth_areas.map((g, i) => <li key={i} className="flex gap-1.5"><span className="text-warning shrink-0">~</span> {g}</li>)}
              </ul>
            </div>
          </div>
          {summary.recent_progress && (
            <p className="text-xs text-ink-secondary mt-3"><span className="font-semibold text-ink">Recent progress:</span> {summary.recent_progress}</p>
          )}
          <p className="text-xs mt-2 p-2 bg-accent/5 rounded-lg text-ink-secondary"><span className="font-semibold text-accent">Recommendation:</span> {summary.recommendation}</p>
        </div>
      )}

      {role && roleGaps.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-surface border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-ink">Role Requirements: {role.name}</h2>
              <span className="text-xs px-2.5 py-1 rounded-full bg-canvas border border-border text-ink-secondary">
                {roleGaps.filter(g => g.coverage_pct === 100).length}/{roleGaps.length} complete
              </span>
            </div>
            <div className="space-y-2">
              {roleGaps.map(gap => (
                <div key={gap.skill_set_id} className="flex items-center justify-between py-2 px-3 rounded-lg bg-canvas">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${gap.coverage_pct === 100 ? 'bg-success' : gap.coverage_pct >= 50 ? 'bg-warning' : 'bg-danger'}`} />
                    <span className="text-sm text-ink">{gap.skill_set_name}</span>
                    <span className={`text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded font-medium ${
                      gap.priority === 'critical' ? 'bg-danger/10 text-danger' :
                      gap.priority === 'high' ? 'bg-warning/10 text-warning' :
                      'bg-ink-muted/10 text-ink-muted'
                    }`}>{gap.priority}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className={gap.coverage_pct === 100 ? 'text-success' : 'text-danger'}>
                      {gap.assessed_skills}/{gap.total_skills}
                    </span>
                    <span className="text-ink-secondary">
                      {gap.coverage_pct}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <SkillRadarChart
            title="Skill Set Coverage"
            data={roleGaps.map(g => ({
              skill: g.skill_set_name,
              actual: Math.round((g.coverage_pct / 100) * 4) as import('../lib/types').ProficiencyLevel,
              required: 4 as import('../lib/types').ProficiencyLevel,
              category: role.name,
            }))}
          />
          <EmployeeActivityLog employeeId={employee.id} />
        </div>
      )}

      {canManagerRate && hasUnpublishedManagerAssessments && (
        <div className="flex items-center gap-3 p-4 bg-warning/10 border border-warning/20 rounded-xl">
          <Eye size={16} className="text-warning" />
          <span className="text-sm text-ink flex-1">Your manager assessments are hidden from the employee until published.</span>
          <Button onClick={() => publishAssessments()} disabled={publishing}>
            {publishing ? 'Publishing…' : 'Publish Assessments'}
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...skillSets]
          .filter(c => c.skills.length > 0)
          .sort((a, b) => b.avg_level - a.avg_level)
          .map(cat => (
          <SkillCategoryCard
            key={cat.id}
            category={canManagerRate
              ? { ...cat, skills: cat.skills.map(s => ({ ...s, manager_level: s.manager_level_all })) }
              : cat
            }
            onRate={canSelfRate ? handleRate : undefined}
            onManagerRate={canManagerRate ? handleManagerRate : undefined}
            onPeerRate={canPeerRate ? handlePeerRate : undefined}
            showPerception={canManagerRate ? hasAllManagerAssessments : hasManagerAssessments}
            showPeer={hasPeerAssessments || canPeerRate}
          />
        ))}
      </div>

      <CertificateList
        employeeId={employee.id}
        orgId={employee.org_id}
        canEdit={canSelfRate || canManagerRate}
      />

      <DevelopmentPlan categories={skillSets} />
    </div>
  )
}
