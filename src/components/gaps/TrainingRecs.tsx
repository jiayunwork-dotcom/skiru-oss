import { useMemo } from 'react'
import { Badge } from '../ui/Badge'
import { Sparkles } from 'lucide-react'
import { useGapAnalysis } from '../../hooks/useGapAnalysis'
import type { GapAnalysisRow } from '../../lib/types'

// Generate smart recommendations based on actual gap data
function generateRecommendations(gaps: GapAnalysisRow[]) {
  const activeGaps = gaps.filter(g => g.available_count < g.required_count)
  if (activeGaps.length === 0) return []

  // Sort by priority and gap severity
  const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 }
  const sorted = [...activeGaps].sort((a, b) => {
    const pDiff = priorityOrder[a.priority] - priorityOrder[b.priority]
    if (pDiff !== 0) return pDiff
    return (a.available_count / a.required_count) - (b.available_count / b.required_count)
  })

  return sorted.slice(0, 5).map(gap => {
    const fillPct = Math.round((gap.available_count / gap.required_count) * 100)
    const peopleNeeded = gap.required_count - gap.available_count
    const estimatedHours = gap.min_level <= 2 ? 20 : gap.min_level === 3 ? 40 : 60

    return {
      skill: gap.skill_name,
      category: gap.skill_set_name,
      priority: gap.priority,
      team: gap.team,
      peopleNeeded,
      fillPct,
      action: peopleNeeded >= 3
        ? `Run a team workshop on ${gap.skill_name} (target: level ${gap.min_level}+)`
        : peopleNeeded >= 2
        ? `Pair ${peopleNeeded} engineers with ${gap.skill_name} experts for mentoring`
        : `Assign focused training for 1 engineer to reach level ${gap.min_level}`,
      estimatedHours,
    }
  })
}

export function TrainingRecs() {
  const { data: gaps } = useGapAnalysis()

  const recommendations = useMemo(
    () => generateRecommendations(gaps ?? []),
    [gaps]
  )

  if (recommendations.length === 0) {
    return (
      <div className="bg-surface border border-border rounded-xl p-6">
        <h3 className="text-sm font-bold text-ink mb-4">Training Recommendations</h3>
        <p className="text-xs text-ink-muted">No skill gaps detected. Your team is fully covered!</p>
      </div>
    )
  }

  return (
    <div className="bg-surface border border-border rounded-xl p-6">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles size={14} className="text-accent" />
        <h3 className="text-sm font-bold text-ink">AI Training Recommendations</h3>
      </div>
      <div className="space-y-4">
        {recommendations.map(rec => (
          <div key={rec.skill} className="border-l-2 border-accent/30 pl-3">
            <p className="text-sm font-semibold text-ink mb-1">{rec.skill}</p>
            <p className="text-xs text-ink-secondary mb-2">{rec.action}</p>
            <div className="flex flex-wrap gap-1.5">
              <Badge variant={rec.priority === 'critical' ? 'danger' : rec.priority === 'high' ? 'warning' : 'muted'}>
                {rec.priority}
              </Badge>
              <Badge variant="muted">~{rec.estimatedHours}h training</Badge>
              <Badge variant="default">{rec.peopleNeeded} engineer{rec.peopleNeeded !== 1 ? 's' : ''} needed</Badge>
              {rec.team && <Badge variant="muted">{rec.team}</Badge>}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
