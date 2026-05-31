import { useState } from 'react'
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import { ArrowLeft } from 'lucide-react'

interface RadarDataPoint {
  skill: string
  actual: number
  required?: number
  category?: string
}

interface SkillRadarChartProps {
  data: RadarDataPoint[]
  title?: string
  showRequired?: boolean
}

function aggregate(data: RadarDataPoint[]): RadarDataPoint[] {
  const map = new Map<string, { actualSum: number; requiredSum: number; count: number }>()
  for (const d of data) {
    const cat = d.category ?? 'Other'
    const entry = map.get(cat) ?? { actualSum: 0, requiredSum: 0, count: 0 }
    entry.actualSum += d.actual
    entry.requiredSum += (d.required ?? 0)
    entry.count++
    map.set(cat, entry)
  }
  return Array.from(map, ([cat, v]) => ({
    skill: cat,
    actual: Math.round((v.actualSum / v.count) * 10) / 10,
    required: Math.round((v.requiredSum / v.count) * 10) / 10,
    category: cat,
  }))
}

function BarFallback({ data, showRequired }: { data: RadarDataPoint[]; showRequired: boolean }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} layout="vertical" margin={{ left: 20, right: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
        <XAxis type="number" domain={[0, 4]} tickCount={5} tick={{ fill: 'var(--color-ink-muted)', fontSize: 10 }} />
        <YAxis type="category" dataKey="skill" tick={{ fill: 'var(--color-ink-secondary)', fontSize: 11 }} width={100} />
        <Bar name="Actual" dataKey="actual" fill="var(--color-accent)" radius={[0, 4, 4, 0]} barSize={16} />
        {showRequired && data.some(d => d.required != null) && (
          <Bar name="Required" dataKey="required" fill="var(--color-danger)" fillOpacity={0.3} radius={[0, 4, 4, 0]} barSize={16} />
        )}
        <Tooltip
          contentStyle={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 8,
            fontSize: 12,
          }}
        />
        <Legend wrapperStyle={{ fontSize: 11 }} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function SkillRadarChart({ data, title, showRequired = true }: SkillRadarChartProps) {
  const [drillCategory, setDrillCategory] = useState<string | null>(null)

  if (data.length === 0) return null

  const hasCategoryData = data.some(d => d.category)
  const categoryData = hasCategoryData ? aggregate(data) : null
  const isDrilled = drillCategory !== null

  const chartData = isDrilled
    ? data.filter(d => d.category === drillCategory)
    : categoryData ?? data

  const useBar = chartData.length < 3

  return (
    <div className="bg-surface border border-border rounded-xl p-5">
      <div className="flex items-center gap-2 mb-3">
        {isDrilled && (
          <button
            onClick={() => setDrillCategory(null)}
            className="p-1 rounded hover:bg-canvas text-ink-muted hover:text-ink transition-colors"
          >
            <ArrowLeft size={14} />
          </button>
        )}
        <h3 className="text-sm font-bold text-ink">
          {isDrilled ? drillCategory : title}
        </h3>
        {hasCategoryData && !isDrilled && (
          <span className="text-[10px] text-ink-muted">Click to drill down</span>
        )}
      </div>

      {useBar ? (
        <BarFallback data={chartData} showRequired={showRequired} />
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <RadarChart data={chartData} cx="50%" cy="50%" outerRadius="70%">
            <PolarGrid stroke="var(--color-border)" />
            <PolarAngleAxis
              dataKey="skill"
              tick={{ fill: 'var(--color-ink-secondary)', fontSize: 11, cursor: hasCategoryData && !isDrilled ? 'pointer' : 'default' }}
              onClick={(e: { value?: string }) => {
                if (hasCategoryData && !isDrilled && e.value) {
                  setDrillCategory(e.value)
                }
              }}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 4]}
              tickCount={5}
              tick={{ fill: 'var(--color-ink-muted)', fontSize: 10 }}
            />
            <Radar
              name="Actual"
              dataKey="actual"
              stroke="var(--color-accent)"
              fill="var(--color-accent)"
              fillOpacity={0.25}
              strokeWidth={2}
              style={hasCategoryData && !isDrilled ? { cursor: 'pointer' } : undefined}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              onClick={(data: any) => {
                if (hasCategoryData && !isDrilled && data?.skill) {
                  setDrillCategory(data.skill)
                }
              }}
            />
            {showRequired && chartData.some(d => d.required != null) && (
              <Radar
                name="Required"
                dataKey="required"
                stroke="var(--color-danger)"
                fill="var(--color-danger)"
                fillOpacity={0.08}
                strokeWidth={2}
                strokeDasharray="4 4"
              />
            )}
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
      )}
    </div>
  )
}
