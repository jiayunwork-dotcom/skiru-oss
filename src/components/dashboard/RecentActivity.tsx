import { useNavigate } from 'react-router-dom'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { formatRelativeTime } from '../../lib/utils'
import { useActivityLog } from '../../hooks/useActivityLog'

const actionLabel: Record<string, string> = {
  level_up: 'leveled up in',
  certification: 'got certified in',
  new_skill: 'started learning',
  assessment: 'was assessed in',
}

export function RecentActivity() {
  const navigate = useNavigate()
  const { data: log, isPending } = useActivityLog()

  return (
    <div className="bg-surface border border-border rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold text-ink">Recent Activity</h2>
        <Badge variant="muted">Live</Badge>
      </div>
      <div className="space-y-4">
        {isPending && <p className="text-sm text-ink-muted">Loading…</p>}
        {log?.map(entry => (
          <div key={entry.id} className="flex items-start gap-3">
            <Avatar
              name={entry.employee?.full_name ?? '?'}
              color={entry.employee?.avatar_color ?? null}
              size="sm"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-ink">
                <span className="font-semibold">{entry.employee?.full_name}</span>
                {' '}{actionLabel[entry.action] ?? entry.action}{' '}
                <span className="font-semibold">{entry.skill?.name}</span>
              </p>
              <div className="flex items-center gap-2 mt-1">
                {entry.new_level != null && (
                  <Badge variant="default">LEVEL {entry.new_level}</Badge>
                )}
                <span className="text-[11px] text-ink-muted">{formatRelativeTime(entry.created_at)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <Button variant="secondary" className="w-full justify-center mt-4 text-xs" onClick={() => navigate('/reports')}>
        View Full Audit Log
      </Button>
    </div>
  )
}
