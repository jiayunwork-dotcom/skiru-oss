import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { DashboardStatCards } from '../components/dashboard/StatCards'
import { SkillStrengthChart } from '../components/dashboard/SkillStrengthChart'
import { CriticalGapAlerts } from '../components/dashboard/CriticalGapAlerts'
import { RecentActivity } from '../components/dashboard/RecentActivity'
import { CategoryRadarChart } from '../components/charts/CategoryRadarChart'
import { AIInsightsCard } from '../components/dashboard/AIInsightsCard'
import { ExpiringCertsCard } from '../components/dashboard/ExpiringCertsCard'
import { useEmployees } from '../hooks/useEmployees'
import { useCategoryStrength } from '../hooks/useCategoryStrength'
import { useT } from '../lib/i18n'

export function DashboardPage() {
  const navigate = useNavigate()
  const t = useT()
  const { data: employees } = useEmployees()
  const { data: categories } = useCategoryStrength()

  const topPerformer = employees?.reduce<typeof employees[0] | null>(
    (best, emp) => (!best || emp.coverage_pct > best.coverage_pct ? emp : best),
    null
  )

  const strongestDomain = categories?.[0]

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink tracking-tight">{t('dashboard.title')}</h1>
          <p className="text-sm text-ink-secondary mt-1">{t('dashboard.subtitle')}</p>
        </div>
        <Button onClick={() => navigate('/reports')}>{t('dashboard.generateReport')}</Button>
      </div>

      <DashboardStatCards />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-5">
        <SkillStrengthChart />
        <div className="space-y-5">
          <AIInsightsCard />
          <ExpiringCertsCard />
          <CriticalGapAlerts />
          <RecentActivity />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <CategoryRadarChart />
        <div className="bg-surface border border-border rounded-xl p-6 flex flex-col justify-center">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-ink-muted mb-2">{t('dashboard.topPerformer')}</p>
          <p className="text-xl font-bold text-ink">{topPerformer?.full_name ?? '—'}</p>
          <p className="text-sm text-accent">{topPerformer?.role ?? t('dashboard.noEmployees')}</p>
          {topPerformer && (
            <p className="text-2xl font-bold text-success mt-2">{topPerformer.coverage_pct}%</p>
          )}
        </div>
        <div className="bg-surface border border-border rounded-xl p-6 flex flex-col justify-center">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-ink-muted mb-2">{t('dashboard.strongestDomain')}</p>
          <p className="text-xl font-bold text-ink">{strongestDomain?.name ?? '—'}</p>
          <p className="text-sm text-success">↗ {strongestDomain?.strength_pct ?? 0}% {t('dashboard.orgStrength')}</p>
        </div>
      </div>
    </div>
  )
}
