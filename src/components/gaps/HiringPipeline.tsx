import { Badge } from '../ui/Badge'
import { useGapAnalysis } from '../../hooks/useGapAnalysis'
import { useMemo } from 'react'

const urgencyVariant: Record<string, 'danger' | 'warning' | 'default' | 'muted'> = {
  critical: 'danger',
  high: 'warning',
  medium: 'default',
  low: 'muted',
}

export function HiringPipeline() {
  const { data: gaps } = useGapAnalysis()

  const hiringNeeds = useMemo(() => {
    if (!gaps) return []
    return gaps
      .filter(g => g.available_count < g.required_count && g.required_count - g.available_count >= 2)
      .sort((a, b) => {
        const order = { critical: 0, high: 1, medium: 2, low: 3 }
        return order[a.priority] - order[b.priority]
      })
      .slice(0, 4)
      .map(g => ({
        skill: g.skill_name,
        category: g.skill_set_name,
        urgency: g.priority,
        needed: g.required_count - g.available_count,
        team: g.team,
      }))
  }, [gaps])

  return (
    <div className="bg-surface border border-border rounded-xl p-6">
      <h3 className="text-sm font-bold text-ink mb-4">Hiring Pipeline</h3>
      {hiringNeeds.length === 0 ? (
        <p className="text-xs text-ink-muted">No urgent hiring needs detected based on current skill gaps.</p>
      ) : (
        <div className="space-y-4">
          {hiringNeeds.map(need => (
            <div key={need.skill}>
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-semibold text-ink">{need.skill} specialist</p>
                <Badge variant={urgencyVariant[need.urgency]}>{need.urgency}</Badge>
              </div>
              <p className="text-xs text-ink-secondary">
                {need.needed} position{need.needed !== 1 ? 's' : ''} needed
                {need.team && ` · ${need.team} team`}
                {` · ${need.category}`}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
