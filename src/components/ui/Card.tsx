import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  danger?: boolean
}

export function Card({ children, className = '', danger = false }: CardProps) {
  const border = danger ? 'border-danger-border bg-danger-subtle' : 'border-border bg-surface'
  return (
    <div className={`rounded-xl p-6 border ${border} hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)] transition-shadow ${className}`}>
      {children}
    </div>
  )
}
