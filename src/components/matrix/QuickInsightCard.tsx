import { useNavigate } from 'react-router-dom'
import { Button } from '../ui/Button'
import { useGapAnalysis } from '../../hooks/useGapAnalysis'

export function QuickInsightCard() {
  const navigate = useNavigate()
  const { data: gaps } = useGapAnalysis()
  const topGap = gaps?.find(g => g.available_count < g.required_count && g.priority === 'critical')

  return (
    <div
      className="rounded-xl p-6 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #4361EE 0%, #7C3AED 100%)' }}
    >
      <p className="text-[11px] font-semibold uppercase tracking-widest text-white opacity-70 mb-2">Quick Insight</p>
      <h3 className="text-lg font-bold text-white mb-2">
        {topGap ? `${topGap.skill_name} Gap` : 'Team Looking Strong'}
      </h3>
      <p className="text-sm text-white opacity-80 mb-4">
        {topGap
          ? `Only ${topGap.available_count} of ${topGap.required_count} required engineers have ${topGap.skill_name} at level ${topGap.min_level}+. Consider upskilling or hiring.`
          : 'All critical skill requirements are currently met. Keep tracking to stay ahead.'}
      </p>
      <Button
        variant="secondary"
        className="text-xs border-white text-white hover:bg-white/20 bg-transparent border-white/40"
        onClick={() => navigate('/gap-analysis')}
      >
        {topGap ? 'View Gap Analysis' : 'View Details'}
      </Button>
    </div>
  )
}
