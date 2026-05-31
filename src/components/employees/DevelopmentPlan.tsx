import { useState } from 'react'
import type { SkillSetWithSkills } from '../../lib/types'

interface DevelopmentPlanProps {
  categories: SkillSetWithSkills[]
}

function Section({ title, skills, bg, color, maxInitial = 5 }: {
  title: string; skills: { id: string; name: string; level: number }[]; bg: string; color: string; maxInitial?: number
}) {
  const [expanded, setExpanded] = useState(false)
  const visible = expanded ? skills : skills.slice(0, maxInitial)
  const hasMore = skills.length > maxInitial

  return (
    <div className={`${bg} rounded-xl p-4`}>
      <div className="flex items-center justify-between mb-2">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-ink-muted">{title}</p>
        <span className="text-xs font-bold text-ink-muted">{skills.length}</span>
      </div>
      {skills.length === 0
        ? <p className="text-xs text-ink-muted">None</p>
        : <>
            {visible.map(s => (
              <p key={s.id} className={`text-sm font-medium ${color} mb-0.5`}>→ {s.name}</p>
            ))}
            {hasMore && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="text-xs text-ink-muted hover:text-ink-secondary mt-1"
              >
                {expanded ? 'Show less' : `+${skills.length - maxInitial} more…`}
              </button>
            )}
          </>
      }
    </div>
  )
}

export function DevelopmentPlan({ categories }: DevelopmentPlanProps) {
  const allSkills = categories.flatMap(c => c.skills)
  // Use manager rating if available, otherwise fall back to self-assessment
  const effectiveLevel = (s: typeof allSkills[0]) => s.manager_level ?? s.level
  const ratedSkills = allSkills.filter(s => effectiveLevel(s) > 0)
  const unratedCount = allSkills.filter(s => effectiveLevel(s) === 0).length
  const hasManagerRatings = allSkills.some(s => s.manager_level != null && s.manager_level > 0)

  const upskill     = ratedSkills.filter(s => effectiveLevel(s) === 1)
  const strengthen  = ratedSkills.filter(s => effectiveLevel(s) === 2)
  const expertTrack = ratedSkills.filter(s => effectiveLevel(s) === 3)

  return (
    <div className="bg-surface border border-border rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-ink">Development Plan</h3>
          <p className="text-xs text-ink-muted mt-0.5">
            Based on {hasManagerRatings ? 'manager ratings' : 'self-assessments'}
          </p>
        </div>
        {unratedCount > 0 && (
          <span className="text-xs text-ink-muted">{unratedCount} skills not yet rated</span>
        )}
      </div>
      <div className="grid grid-cols-3 gap-4">
        <Section title="Upskill Priority" skills={upskill}     bg="bg-danger-subtle"  color="text-danger" />
        <Section title="Strengthen"       skills={strengthen}  bg="bg-warning-subtle" color="text-warning" />
        <Section title="Expert Track"     skills={expertTrack} bg="bg-success-subtle" color="text-success" />
      </div>
    </div>
  )
}
