import { useNavigate } from 'react-router-dom'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { ProgressBar } from '../ui/ProgressBar'
import type { GapAnalysisRow } from '../../lib/types'

type Variant = 'default' | 'success' | 'warning' | 'danger' | 'muted'

const priorityVariant: Record<string, Variant> = {
  critical: 'danger', high: 'warning', medium: 'default', low: 'muted'
}

export function GapCard({ gap }: { gap: GapAnalysisRow }) {
  const navigate = useNavigate()
  const fillPct = Math.min(100, (gap.available_count / gap.required_count) * 100)
  const gapCount = gap.required_count - gap.available_count

  return (
    <div className="bg-surface border border-border rounded-xl p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-sm font-bold text-ink">{gap.skill_name}</h3>
            <Badge variant="muted">{gap.skill_set_name}</Badge>
          </div>
          <p className="text-xs text-ink-secondary mb-3">
            {gap.available_count} of {gap.required_count} required at Level {gap.min_level}+
            {gap.team && ` · ${gap.team} team`}
          </p>
          <ProgressBar value={fillPct} height={8} />
          {gapCount > 0 && (
            <p className="text-xs text-danger font-semibold mt-1.5">Gap: -{gapCount}</p>
          )}
        </div>
        <div className="flex flex-col items-end gap-2 flex-shrink-0">
          <Badge variant={priorityVariant[gap.priority]}>{gap.priority}</Badge>
          <Button variant="secondary" className="text-xs py-1" onClick={() => navigate('/roles-skills')}>Plan →</Button>
        </div>
      </div>
    </div>
  )
}
