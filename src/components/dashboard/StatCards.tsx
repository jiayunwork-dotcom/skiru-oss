import { Users, BookOpen, TrendingUp, AlertTriangle } from 'lucide-react'
import { StatCard } from '../ui/StatCard'
import { ProgressBar } from '../ui/ProgressBar'
import { SkeletonCard } from '../ui/Skeleton'
import { useEmployees } from '../../hooks/useEmployees'
import { useGapAnalysis } from '../../hooks/useGapAnalysis'
import { useSkills } from '../../hooks/useSkills'

export function DashboardStatCards() {
  const { data: employees, isPending: empLoading } = useEmployees()
  const { data: gaps, isPending: gapLoading } = useGapAnalysis()
  const { data: skills, isPending: skillsLoading } = useSkills()

  if (empLoading || gapLoading || skillsLoading) {
    return (
      <div className="grid grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
      </div>
    )
  }

  const totalEmployees = employees?.length ?? 0
  const totalSkills = skills?.length ?? 0
  const categoryCount = new Set(skills?.map(s => s.skill_set_id)).size
  const avgCoverage = employees?.length
    ? Math.round(employees.reduce((s, e) => s + e.coverage_pct, 0) / employees.length)
    : 0
  const criticalGaps = gaps?.filter(g => g.available_count < g.required_count && g.priority === 'critical').length ?? 0

  return (
    <div className="grid grid-cols-4 gap-4">
      <StatCard label="Employees" value={totalEmployees} subtitle="↗ Active team members" icon={<Users size={20} />} />
      <StatCard label="Tracked Skills" value={totalSkills} subtitle={`Across ${categoryCount} skill sets`} icon={<BookOpen size={20} />} />
      <StatCard label="Avg. Coverage" value={`${avgCoverage}%`} icon={<TrendingUp size={20} />}>
        <ProgressBar value={avgCoverage} height={6} className="mt-2" />
      </StatCard>
      <StatCard
        label="Critical Gaps"
        value={criticalGaps}
        subtitle="Immediate action required"
        icon={<AlertTriangle size={20} />}
        danger
      />
    </div>
  )
}
