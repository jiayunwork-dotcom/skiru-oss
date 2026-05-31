import type { CSSProperties } from 'react'
import type { ProficiencyLevel } from './types'

/**
 * Get initials from a full name (up to 2 chars)
 * "Alice Chen" → "AC", "Bob" → "B"
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('')
}

/**
 * Coverage percentage → Tailwind text color class
 * < 50% → danger, 50–79% → warning, ≥ 80% → success
 */
export function coverageColor(pct: number): string {
  if (pct >= 80) return 'text-success'
  if (pct >= 50) return 'text-warning'
  return 'text-danger'
}

/**
 * ProficiencyLevel → Tailwind bg/text color pair
 */
export function levelColor(level: ProficiencyLevel): { bg: string; text: string } {
  switch (level) {
    case 0: return { bg: 'bg-border', text: 'text-ink-muted' }
    case 1: return { bg: 'bg-warning-subtle', text: 'text-warning' }
    case 2: return { bg: 'bg-accent-subtle', text: 'text-accent' }
    case 3: return { bg: 'bg-success-subtle', text: 'text-success' }
    case 4: return { bg: 'bg-success', text: 'text-surface' }
  }
}

/**
 * ISO date string → human-friendly relative time
 * "2 days ago", "3 weeks ago", "just now"
 */
export function formatRelativeTime(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime()
  const minutes = Math.floor(diff / 60_000)
  const hours = Math.floor(diff / 3_600_000)
  const days = Math.floor(diff / 86_400_000)
  const weeks = Math.floor(days / 7)
  const months = Math.floor(days / 30)

  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  if (weeks < 4) return `${weeks}w ago`
  return `${months}mo ago`
}

/**
 * Priority string → Tailwind badge color classes
 */
export function priorityColor(priority: string): { bg: string; text: string; border: string } {
  switch (priority) {
    case 'critical': return { bg: 'bg-danger-subtle', text: 'text-danger', border: 'border-danger-border' }
    case 'high':     return { bg: 'bg-warning-subtle', text: 'text-warning', border: 'border-border' }
    case 'medium':   return { bg: 'bg-accent-subtle', text: 'text-accent', border: 'border-border' }
    default:         return { bg: 'bg-canvas', text: 'text-ink-muted', border: 'border-border' }
  }
}

/**
 * Generate a deterministic avatar background style from a color hex string
 * Falls back to accent color if no color provided
 */
export function avatarBgStyle(color: string | null): CSSProperties {
  return { backgroundColor: color ?? '#4361EE' }
}
