import { useNavigate } from 'react-router-dom'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { ProgressBar } from '../ui/ProgressBar'
import { coverageColor } from '../../lib/utils'
import type { EmployeeWithCoverage, RoleLevel } from '../../lib/types'

const LEVEL_COLORS: Record<RoleLevel, string> = {
  junior:       'bg-emerald-100 text-emerald-700 border-emerald-200',
  intermediate: 'bg-blue-100 text-blue-700 border-blue-200',
  expert:       'bg-violet-100 text-violet-700 border-violet-200',
  manager:      'bg-amber-100 text-amber-700 border-amber-200',
}

const LEVEL_LABELS: Record<RoleLevel, string> = {
  junior: 'Junior', intermediate: 'Intermediate', expert: 'Expert', manager: 'Manager',
}

const TEAM_COLORS: Record<string, string> = {
  'Development':      'border-l-blue-400',
  'Design & Content': 'border-l-rose-400',
  'Management':       'border-l-amber-400',
  // Legacy team names
  'Frontend':         'border-l-blue-400',
  'Backend':          'border-l-violet-400',
  'DevOps':           'border-l-emerald-400',
}

export function EmployeeCard({ employee }: { employee: EmployeeWithCoverage }) {
  const navigate = useNavigate()
  const coverageCls = coverageColor(employee.coverage_pct)
  const teamBorder = TEAM_COLORS[employee.team ?? ''] ?? 'border-l-ink-muted'

  return (
    <div
      className={`bg-surface border border-border border-l-4 ${teamBorder} rounded-xl p-5 cursor-pointer card-hover`}
      onClick={() => navigate(`/employees/${employee.id}`)}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <Avatar name={employee.full_name} color={employee.avatar_color} size="md" />
          <div>
            <p className="text-sm font-bold text-ink">{employee.full_name}</p>
            <p className="text-xs text-ink-secondary">{employee.role}</p>
          </div>
        </div>
        <div className="text-right">
          <p className={`text-xl font-bold ${coverageCls}`}>{employee.coverage_pct}%</p>
          <p className="text-[10px] text-ink-muted uppercase tracking-wide">Coverage</p>
        </div>
      </div>
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="muted">{employee.team ?? 'No team'}</Badge>
        {employee.level && (
          <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${LEVEL_COLORS[employee.level]}`}>
            {LEVEL_LABELS[employee.level]}
          </span>
        )}
        {employee.is_manager && <Badge variant="default">Manager</Badge>}
        {employee.role_fit_pct != null && (
          <Badge variant={employee.role_fit_pct >= 80 ? 'success' : employee.role_fit_pct >= 50 ? 'default' : 'danger'}>
            {employee.role_fit_pct}% Role Fit
          </Badge>
        )}
      </div>
      <ProgressBar value={employee.coverage_pct} height={6} />
    </div>
  )
}
