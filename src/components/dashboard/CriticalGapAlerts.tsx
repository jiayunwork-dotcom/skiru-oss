import { useGapAnalysis } from '../../hooks/useGapAnalysis'
import { Badge } from '../ui/Badge'

export function CriticalGapAlerts() {
  const { data: gaps } = useGapAnalysis()
  const critical = gaps?.filter(g => g.available_count < g.required_count) ?? []

  return (
    <div className="bg-surface border border-border rounded-xl p-6">
      <h2 className="text-base font-bold text-ink mb-4">Critical Gap Alerts</h2>
      <div className="space-y-3">
        {critical.length === 0 && (
          <p className="text-sm text-ink-muted">No critical gaps detected.</p>
        )}
        {critical.map(gap => {
          const isCritical = gap.priority === 'critical'
          return (
            <div
              key={gap.requirement_id}
              className={`p-3 rounded-lg border-l-[3px] ${
                isCritical
                  ? 'bg-danger-subtle border-danger'
                  : 'bg-border-light border-accent'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-ink">{gap.skill_name}</p>
                  <p className="text-xs text-ink-secondary mt-0.5">
                    {gap.available_count} of {gap.required_count} required at L{gap.min_level}+
                  </p>
                </div>
                <Badge variant={isCritical ? 'danger' : 'default'}>{gap.priority}</Badge>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
