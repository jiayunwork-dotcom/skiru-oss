import { Activity, TrendingUp, Award, BookOpen, ClipboardCheck } from 'lucide-react'
import { Badge } from '../ui/Badge'
import { formatRelativeTime } from '../../lib/utils'
import { useEmployeeActivityLog } from '../../hooks/useActivityLog'
import type { ActivityAction } from '../../lib/types'

const actionConfig: Record<ActivityAction, { label: string; icon: typeof TrendingUp; variant: 'default' | 'success' | 'warning' }> = {
  level_up:      { label: 'Leveled up in',      icon: TrendingUp,     variant: 'success' },
  certification: { label: 'Got certified in',    icon: Award,          variant: 'default' },
  new_skill:     { label: 'Started learning',    icon: BookOpen,       variant: 'warning' },
  assessment:    { label: 'Was assessed in',     icon: ClipboardCheck, variant: 'default' },
}

export function EmployeeActivityLog({ employeeId }: { employeeId: string }) {
  const { data: log, isPending } = useEmployeeActivityLog(employeeId)

  return (
    <div className="bg-surface border border-border rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <Activity size={15} className="text-ink-muted" />
        <h2 className="text-sm font-bold text-ink">Recent Activity</h2>
        {log && log.length > 0 && (
          <Badge variant="muted">{log.length}</Badge>
        )}
      </div>

      {isPending && <p className="text-sm text-ink-muted">Loading...</p>}

      {!isPending && (!log || log.length === 0) && (
        <p className="text-sm text-ink-muted">No activity recorded yet.</p>
      )}

      {log && log.length > 0 && (
        <div className="relative max-h-80 overflow-y-auto pr-1">
          <div className="absolute left-[11px] top-2 bottom-2 w-px bg-border" />
          <div className="space-y-3">
            {log.map(entry => {
              const config = actionConfig[entry.action] ?? actionConfig.assessment
              const Icon = config.icon
              return (
                <div key={entry.id} className="flex items-start gap-3 relative">
                  <div className="w-[23px] h-[23px] rounded-full bg-canvas border border-border flex items-center justify-center flex-shrink-0 z-10">
                    <Icon size={11} className="text-ink-muted" />
                  </div>
                  <div className="flex-1 min-w-0 pt-0.5">
                    <p className="text-sm text-ink">
                      {config.label}{' '}
                      <span className="font-semibold">{entry.skill?.name ?? 'Unknown'}</span>
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      {entry.old_level != null && entry.new_level != null && (
                        <span className="text-[11px] text-ink-muted">
                          Level {entry.old_level} &rarr; {entry.new_level}
                        </span>
                      )}
                      {entry.old_level == null && entry.new_level != null && (
                        <Badge variant={config.variant}>Level {entry.new_level}</Badge>
                      )}
                      <span className="text-[11px] text-ink-muted">{formatRelativeTime(entry.created_at)}</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
