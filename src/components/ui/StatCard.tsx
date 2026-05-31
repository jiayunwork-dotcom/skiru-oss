import type { ReactNode } from 'react'
import { Card } from './Card'

interface StatCardProps {
  label: string
  value: string | number
  subtitle?: string
  icon?: ReactNode
  danger?: boolean
  children?: ReactNode
}

export function StatCard({ label, value, subtitle, icon, danger, children }: StatCardProps) {
  return (
    <Card danger={danger} className="relative">
      {icon && (
        <div className="absolute top-5 right-5 text-ink-muted opacity-40">{icon}</div>
      )}
      <p className="text-[11px] font-semibold uppercase tracking-widest text-ink-muted mb-2">{label}</p>
      <p className={`text-3xl font-bold ${danger ? 'text-danger' : 'text-ink'}`}>{value}</p>
      {subtitle && (
        <p className={`text-xs mt-1 ${danger ? 'text-danger font-semibold uppercase tracking-wide' : 'text-ink-secondary'}`}>
          {subtitle}
        </p>
      )}
      {children}
    </Card>
  )
}
