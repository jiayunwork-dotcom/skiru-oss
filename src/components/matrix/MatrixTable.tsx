import { useNavigate } from 'react-router-dom'
import { ProficiencyIcon } from '../ui/ProficiencyIcon'
import { Avatar } from '../ui/Avatar'
import { ProgressBar } from '../ui/ProgressBar'
import { Skeleton } from '../ui/Skeleton'
import { Tooltip } from '../ui/Tooltip'
import { SKILL_LEVELS } from '../../lib/skillLevels'
import type { MatrixData, ProficiencyLevel } from '../../lib/types'

const HEATMAP_COLORS: Record<number, string> = {
  0: 'bg-ink-muted/5',
  1: 'bg-danger/10',
  2: 'bg-warning/10',
  3: 'bg-accent/10',
  4: 'bg-success/15',
}

interface MatrixTableProps {
  data: MatrixData | undefined
  isPending: boolean
  roleRequirements?: Map<string, Set<string>>
}

export function MatrixTable({ data, isPending, roleRequirements }: MatrixTableProps) {
  const navigate = useNavigate()

  if (isPending) {
    return (
      <div className="space-y-2 p-4">
        {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
      </div>
    )
  }

  if (!data || data.employees.length === 0) {
    return <p className="p-6 text-sm text-ink-muted">No data available.</p>
  }

  const { employees, skills, teamAverage } = data

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-[#FAFBFC] border-b border-border">
            <th className="sticky left-0 bg-[#FAFBFC] text-[11px] font-semibold uppercase tracking-widest text-ink-muted text-left px-4 py-3 min-w-[200px]">
              Employee
            </th>
            {skills.map(skill => (
              <th
                key={skill.id}
                className="text-[11px] font-semibold uppercase tracking-widest text-ink-muted px-3 py-3 min-w-[80px] text-center whitespace-nowrap"
              >
                <Tooltip content={<span>{skill.name}<br /><span className="text-white/60">{skill.skill_set_name}</span></span>}>
                  <span>{skill.name}</span>
                </Tooltip>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {employees.map(emp => (
            <tr
              key={emp.id}
              className="border-b border-border-light hover:bg-[#FAFBFC] transition-colors cursor-pointer"
              onClick={() => navigate(`/employees/${emp.id}`)}
            >
              <td className="sticky left-0 bg-inherit px-4 py-3">
                <div className="flex items-center gap-3">
                  <Avatar name={emp.full_name} color={emp.avatar_color} size="sm" />
                  <div>
                    <p className="text-sm font-semibold text-ink">{emp.full_name}</p>
                    <p className="text-xs text-ink-muted">{emp.role}</p>
                  </div>
                </div>
              </td>
              {skills.map(skill => {
                const level = (emp.assessments[skill.id] ?? 0) as ProficiencyLevel
                const info = SKILL_LEVELS[level]
                const reqSkillIds = emp.role_id ? roleRequirements?.get(emp.role_id) : undefined
                const isRequired = reqSkillIds?.has(skill.id) ?? false
                const meetsRequirement = isRequired && level > 0
                const belowRequirement = isRequired && level === 0

                // Cell background: role requirement tint overlays the heatmap
                let cellBg = HEATMAP_COLORS[level]
                if (belowRequirement) cellBg = 'bg-danger/15 ring-1 ring-inset ring-danger/20'
                else if (meetsRequirement) cellBg = 'bg-success/15 ring-1 ring-inset ring-success/20'

                const tooltipText = isRequired
                  ? <span><strong>{info.label}</strong><br />{info.description}<br /><span className="text-white/60">Required by role</span></span>
                  : <span><strong>{info.label}</strong><br />{info.description}</span>

                return (
                  <td key={skill.id} className={`px-3 py-3 text-center ${cellBg}`}>
                    <div className="flex justify-center">
                      <Tooltip content={tooltipText}>
                        <ProficiencyIcon level={level} size={22} />
                      </Tooltip>
                    </div>
                  </td>
                )
              })}
            </tr>
          ))}

          {/* Team average row */}
          <tr className="bg-accent-subtle border-t-2 border-accent/20">
            <td className="sticky left-0 bg-accent-subtle px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-accent uppercase tracking-wide">Team Average</span>
              </div>
            </td>
            {skills.map(skill => {
              const avg = teamAverage[skill.id] ?? 0
              return (
                <td key={skill.id} className="px-3 py-2 text-center">
                  <ProgressBar value={(avg / 4) * 100} height={4} className="mb-1" />
                  <span className="text-[11px] font-semibold text-accent">{avg.toFixed(1)}</span>
                </td>
              )
            })}
          </tr>
        </tbody>
      </table>
    </div>
  )
}
