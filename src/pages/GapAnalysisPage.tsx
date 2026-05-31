import { useState } from 'react'
import { StatCard } from '../components/ui/StatCard'
import { GapCard } from '../components/gaps/GapCard'
import { AddRequirementModal } from '../components/gaps/AddRequirementModal'
import { TrainingRecs } from '../components/gaps/TrainingRecs'
import { HiringPipeline } from '../components/gaps/HiringPipeline'
import { SkeletonCard } from '../components/ui/Skeleton'
import { EmptyState } from '../components/ui/EmptyState'
import { Button } from '../components/ui/Button'
import { useGapAnalysis } from '../hooks/useGapAnalysis'
import { useUIStore } from '../store/uiStore'
import { AlertTriangle, TrendingDown, Plus } from 'lucide-react'

const FILTERS = ['all', 'critical', 'high', 'medium', 'low'] as const

export function GapAnalysisPage() {
  const { gapFilter, setGapFilter } = useUIStore()
  const { data: gaps, isPending } = useGapAnalysis()
  const [showAddModal, setShowAddModal] = useState(false)

  const activeGaps = gaps?.filter(g => g.available_count < g.required_count) ?? []
  const filtered = gapFilter === 'all'
    ? activeGaps
    : activeGaps.filter(g => g.priority === gapFilter)

  const criticalCount = activeGaps.filter(g => g.priority === 'critical').length
  const highCount     = activeGaps.filter(g => g.priority === 'high').length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink tracking-tight">Gap Analysis</h1>
          <p className="text-sm text-ink-secondary mt-1">Identify skill shortfalls and plan for growth.</p>
        </div>
        <Button onClick={() => setShowAddModal(true)}><Plus size={16} className="mr-1" /> Add Requirement</Button>
      </div>

      {showAddModal && <AddRequirementModal onClose={() => setShowAddModal(false)} />}

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Active Gaps"    value={activeGaps.length} danger={activeGaps.length > 0} icon={<AlertTriangle size={20} />} subtitle={`${criticalCount} critical`} />
        <StatCard label="High Priority"  value={highCount}     icon={<TrendingDown size={20} />} subtitle="Needs attention" />
        <StatCard label="Skills Tracked" value={gaps?.length ?? 0} subtitle="Total requirements" />
        <StatCard label="Coverage"       value={activeGaps.length === 0 ? '100%' : `${Math.round(((gaps?.length ?? 0) - activeGaps.length) / Math.max(gaps?.length ?? 1, 1) * 100)}%`} subtitle="Requirements met" />
      </div>

      {/* Priority filter pills */}
      <div className="flex gap-2">
        {FILTERS.map(f => (
          <button
            key={f}
            onClick={() => setGapFilter(f)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors ${
              gapFilter === f
                ? 'bg-accent text-white'
                : 'bg-surface border border-border text-ink-secondary hover:bg-border-light'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Gap cards */}
      {isPending && (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {!isPending && filtered.length === 0 && (
        <EmptyState title="No gaps found" description="All skill requirements are currently met for this filter." />
      )}

      <div className="space-y-3">
        {filtered.map(gap => <GapCard key={gap.requirement_id} gap={gap} />)}
      </div>

      {/* Bottom section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <TrainingRecs />
        <HiringPipeline />
      </div>
    </div>
  )
}
