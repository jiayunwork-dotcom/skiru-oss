import { Link } from 'react-router-dom'
import { ProgressBar } from '../ui/ProgressBar'
import { Skeleton } from '../ui/Skeleton'
import { useCategoryStrength } from '../../hooks/useCategoryStrength'

const CATEGORY_COLORS = [
  'linear-gradient(90deg, #4361EE, #6B83F5)',  // blue
  'linear-gradient(90deg, #7C3AED, #A78BFA)',  // violet
  'linear-gradient(90deg, #059669, #34D399)',  // emerald
  'linear-gradient(90deg, #D97706, #FBBF24)',  // amber
  'linear-gradient(90deg, #DB2777, #F472B6)',  // rose
  'linear-gradient(90deg, #0891B2, #22D3EE)',  // cyan
  'linear-gradient(90deg, #EA580C, #FB923C)',  // orange
  'linear-gradient(90deg, #4F46E5, #818CF8)',  // indigo
]

export function SkillStrengthChart() {
  const { data: categories, isPending } = useCategoryStrength()

  return (
    <div className="bg-surface border border-border rounded-xl p-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-base font-bold text-ink">Skill Strength by Category</h2>
        <Link to="/matrix" className="text-xs text-accent hover:underline">View all categories →</Link>
      </div>
      <div className="space-y-4">
        {isPending
          ? [...Array(4)].map((_, i) => <Skeleton key={i} className="h-8 w-full" />)
          : categories?.map((cat, i) => (
            <div key={cat.skill_set_id}>
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-sm font-semibold text-ink">{cat.name}</span>
                <span className="text-xs font-semibold text-ink-secondary">{cat.strength_pct}% Strength</span>
              </div>
              <ProgressBar value={cat.strength_pct} height={10} color={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
            </div>
          ))
        }
      </div>
    </div>
  )
}
