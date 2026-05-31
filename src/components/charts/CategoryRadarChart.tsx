import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip } from 'recharts'
import { useCategoryStrength } from '../../hooks/useCategoryStrength'
import { Skeleton } from '../ui/Skeleton'

export function CategoryRadarChart() {
  const { data: categories, isPending } = useCategoryStrength()

  if (isPending) return <Skeleton className="h-[320px] w-full" />

  const chartData = (categories ?? []).map(c => ({
    category: c.name,
    strength: c.strength_pct,
  }))

  if (chartData.length === 0) return null

  return (
    <div className="bg-surface border border-border rounded-xl p-5">
      <h3 className="text-sm font-bold text-ink mb-2">Org Skill Radar</h3>
      <ResponsiveContainer width="100%" height={260}>
        <RadarChart data={chartData} cx="50%" cy="50%" outerRadius="70%">
          <PolarGrid stroke="var(--color-border)" />
          <PolarAngleAxis
            dataKey="category"
            tick={{ fill: 'var(--color-ink-secondary)', fontSize: 11 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tickCount={5}
            tick={{ fill: 'var(--color-ink-muted)', fontSize: 10 }}
          />
          <Radar
            name="Strength %"
            dataKey="strength"
            stroke="var(--color-accent)"
            fill="var(--color-accent)"
            fillOpacity={0.2}
            strokeWidth={2}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: 8,
              fontSize: 12,
            }}
            formatter={(value) => [`${value}%`, 'Strength']}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}
