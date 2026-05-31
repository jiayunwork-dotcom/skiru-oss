import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, Tooltip } from 'recharts'

const TEAM_COLORS = [
  'var(--color-accent)',
  '#7C3AED',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#EC4899',
  '#0EA5E9',
]

interface TeamComparisonChartProps {
  teams: {
    name: string
    categoryScores: { category: string; avg: number }[]
  }[]
}

export function TeamComparisonChart({ teams }: TeamComparisonChartProps) {
  if (teams.length === 0) return null

  // Build unified data keyed by category
  const allCategories = [...new Set(teams.flatMap(t => t.categoryScores.map(c => c.category)))]
  const data = allCategories.map(cat => {
    const point: Record<string, string | number> = { category: cat }
    for (const team of teams) {
      const score = team.categoryScores.find(c => c.category === cat)
      point[team.name] = score ? Math.round(score.avg * 10) / 10 : 0
    }
    return point
  })

  return (
    <div className="bg-surface border border-border rounded-xl p-5">
      <h3 className="text-sm font-bold text-ink mb-3">Team Skill Comparison</h3>
      <ResponsiveContainer width="100%" height={340}>
        <RadarChart data={data} cx="50%" cy="50%" outerRadius="65%">
          <PolarGrid stroke="var(--color-border)" />
          <PolarAngleAxis
            dataKey="category"
            tick={{ fill: 'var(--color-ink-secondary)', fontSize: 11 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 4]}
            tickCount={5}
            tick={{ fill: 'var(--color-ink-muted)', fontSize: 10 }}
          />
          {teams.map((team, i) => (
            <Radar
              key={team.name}
              name={team.name}
              dataKey={team.name}
              stroke={TEAM_COLORS[i % TEAM_COLORS.length]}
              fill={TEAM_COLORS[i % TEAM_COLORS.length]}
              fillOpacity={0.08}
              strokeWidth={2}
            />
          ))}
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: 8,
              fontSize: 12,
            }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}
