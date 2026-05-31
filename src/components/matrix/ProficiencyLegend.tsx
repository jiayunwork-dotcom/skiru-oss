import { ProficiencyIcon } from '../ui/ProficiencyIcon'
import type { ProficiencyLevel } from '../../lib/types'

const levels: { level: ProficiencyLevel; label: string }[] = [
  { level: 0, label: 'No Proficiency' },
  { level: 1, label: 'Learning Basics' },
  { level: 2, label: 'Intermediate' },
  { level: 3, label: 'Advanced / Fluent' },
  { level: 4, label: 'Expert / Mentor' },
]

export function ProficiencyLegend() {
  return (
    <div className="bg-surface border border-border rounded-xl p-6">
      <h3 className="text-sm font-bold text-ink mb-4">Legend &amp; Proficiency Levels</h3>
      <div className="grid grid-cols-2 gap-3">
        {levels.map(({ level, label }) => (
          <div key={level} className="flex items-center gap-3">
            <ProficiencyIcon level={level} size={28} />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Level {level}</p>
              <p className="text-xs text-ink">{label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
