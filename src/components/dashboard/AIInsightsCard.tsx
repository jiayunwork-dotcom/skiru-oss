import { useMemo } from 'react'
import { Sparkles } from 'lucide-react'
import { useEmployees } from '../../hooks/useEmployees'
import { useGapAnalysis } from '../../hooks/useGapAnalysis'
import { useCategoryStrength } from '../../hooks/useCategoryStrength'

export function AIInsightsCard() {
  const { data: employees } = useEmployees()
  const { data: gaps } = useGapAnalysis()
  const { data: categories } = useCategoryStrength()

  const insights = useMemo(() => {
    const items: string[] = []
    if (!employees || !gaps || !categories) return items

    // Insight 1: Near-ready employees
    const nearReady = employees.filter(e => e.role_fit_pct != null && e.role_fit_pct >= 70 && e.role_fit_pct < 100)
    if (nearReady.length > 0) {
      items.push(
        `${nearReady.length} employee${nearReady.length > 1 ? 's are' : ' is'} close to meeting role requirements (70%+ fit). Targeted training could close the gap quickly.`
      )
    }

    // Insight 2: Critical gaps
    const criticalGaps = gaps.filter(g => g.priority === 'critical' && g.available_count < g.required_count)
    if (criticalGaps.length > 0) {
      const skills = criticalGaps.slice(0, 2).map(g => g.skill_name).join(' and ')
      items.push(
        `${criticalGaps.length} critical skill gap${criticalGaps.length > 1 ? 's' : ''} detected in ${skills}. Consider prioritizing upskilling or hiring.`
      )
    }

    // Insight 3: Weakest category
    const weakest = [...(categories ?? [])].sort((a, b) => a.strength_pct - b.strength_pct)[0]
    const strongest = [...(categories ?? [])].sort((a, b) => b.strength_pct - a.strength_pct)[0]
    if (weakest && strongest && weakest.strength_pct < 50) {
      items.push(
        `${weakest.name} is your weakest skill set at ${weakest.strength_pct}% — consider cross-training from ${strongest.name} (${strongest.strength_pct}%).`
      )
    }

    // Insight 4: High coverage employees
    const stars = employees.filter(e => e.coverage_pct >= 80)
    if (stars.length > 0 && employees.length > 3) {
      items.push(
        `${stars.length} of ${employees.length} employees have 80%+ coverage — potential mentors for the rest of the team.`
      )
    }

    // Insight 5: Uncovered employees
    const low = employees.filter(e => e.coverage_pct < 30)
    if (low.length > 0) {
      items.push(
        `${low.length} employee${low.length > 1 ? 's have' : ' has'} less than 30% skill coverage. Consider onboarding assessments.`
      )
    }

    return items.slice(0, 3)
  }, [employees, gaps, categories])

  if (insights.length === 0) return null

  return (
    <div className="bg-gradient-to-br from-accent/5 to-accent/10 border border-accent/20 rounded-xl p-5">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles size={15} className="text-accent" />
        <h3 className="text-sm font-bold text-accent">AI Insights</h3>
      </div>
      <ul className="space-y-2.5">
        {insights.map((insight, i) => (
          <li key={i} className="flex gap-2 text-xs text-ink-secondary leading-relaxed">
            <span className="text-accent mt-0.5 shrink-0">&#x2022;</span>
            {insight}
          </li>
        ))}
      </ul>
    </div>
  )
}
