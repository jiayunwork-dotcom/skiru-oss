import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import type { Employee, RoleLevel } from '../../lib/types'

const LEVEL_BADGE: Record<RoleLevel, { label: string; color: string }> = {
  junior:       { label: 'Junior',       color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  intermediate: { label: 'Intermediate', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  expert:       { label: 'Expert',       color: 'bg-violet-100 text-violet-700 border-violet-200' },
  manager:      { label: 'Manager',      color: 'bg-amber-100 text-amber-700 border-amber-200' },
}

interface ProfileHeaderProps {
  employee: Employee
  coveragePct: number
  expertCount: number
  totalSkills: number
  gapCount: number
}

export function ProfileHeader({ employee, coveragePct, expertCount, totalSkills, gapCount }: ProfileHeaderProps) {
  const color = employee.avatar_color ?? '#4361EE'
  return (
    <div className="bg-surface border border-border rounded-xl overflow-hidden">
      <div className="h-1.5" style={{ background: `linear-gradient(90deg, ${color}, ${color}88)` }} />
      <div className="p-6 flex items-start gap-5">
        <Avatar name={employee.full_name} color={employee.avatar_color} size="lg" />
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-ink">{employee.full_name}</h1>
          <div className="flex items-center gap-2 mt-0.5">
            <p className="text-sm text-ink-secondary">{employee.role} · {employee.team}</p>
            {employee.level && (
              <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${LEVEL_BADGE[employee.level].color}`}>
                {LEVEL_BADGE[employee.level].label}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="default">{coveragePct}% Coverage</Badge>
            {employee.hired_at && (
              <Badge variant="muted">Since {new Date(employee.hired_at).getFullYear()}</Badge>
            )}
          </div>
        </div>
        <div className="flex gap-6 text-center">
          <div>
            <p className="text-xl font-bold text-warning">{expertCount}</p>
            <p className="text-[10px] uppercase tracking-wide text-ink-muted">Expert</p>
          </div>
          <div>
            <p className="text-xl font-bold text-ink">{totalSkills}</p>
            <p className="text-[10px] uppercase tracking-wide text-ink-muted">Skills</p>
          </div>
          <div>
            <p className="text-xl font-bold text-danger">{gapCount}</p>
            <p className="text-[10px] uppercase tracking-wide text-ink-muted">Gaps</p>
          </div>
        </div>
      </div>
    </div>
  )
}
