import { describe, it, expect } from 'vitest'
import { getInitials, coverageColor, levelColor, formatRelativeTime, priorityColor } from './utils'

describe('getInitials', () => {
  it('returns up to 2 initials from a full name', () => {
    expect(getInitials('Alice Chen')).toBe('AC')
    expect(getInitials('Bob')).toBe('B')
    expect(getInitials('Jean Paul Dupont')).toBe('JP')
  })

  it('handles extra whitespace', () => {
    expect(getInitials('  Alice  Chen  ')).toBe('AC')
  })
})

describe('coverageColor', () => {
  it('returns danger for < 50%', () => {
    expect(coverageColor(0)).toBe('text-danger')
    expect(coverageColor(49)).toBe('text-danger')
  })

  it('returns warning for 50-79%', () => {
    expect(coverageColor(50)).toBe('text-warning')
    expect(coverageColor(79)).toBe('text-warning')
  })

  it('returns success for >= 80%', () => {
    expect(coverageColor(80)).toBe('text-success')
    expect(coverageColor(100)).toBe('text-success')
  })
})

describe('levelColor', () => {
  it('returns correct color pairs for each level', () => {
    expect(levelColor(0)).toEqual({ bg: 'bg-border', text: 'text-ink-muted' })
    expect(levelColor(1)).toEqual({ bg: 'bg-warning-subtle', text: 'text-warning' })
    expect(levelColor(2)).toEqual({ bg: 'bg-accent-subtle', text: 'text-accent' })
    expect(levelColor(3)).toEqual({ bg: 'bg-success-subtle', text: 'text-success' })
    expect(levelColor(4)).toEqual({ bg: 'bg-success', text: 'text-surface' })
  })
})

describe('formatRelativeTime', () => {
  it('returns "just now" for < 1 min', () => {
    const now = new Date().toISOString()
    expect(formatRelativeTime(now)).toBe('just now')
  })

  it('returns minutes ago', () => {
    const date = new Date(Date.now() - 30 * 60_000).toISOString()
    expect(formatRelativeTime(date)).toBe('30m ago')
  })

  it('returns days ago', () => {
    const date = new Date(Date.now() - 3 * 86_400_000).toISOString()
    expect(formatRelativeTime(date)).toBe('3d ago')
  })
})

describe('priorityColor', () => {
  it('returns danger colors for critical', () => {
    const colors = priorityColor('critical')
    expect(colors.bg).toBe('bg-danger-subtle')
    expect(colors.text).toBe('text-danger')
  })

  it('returns default colors for unknown priority', () => {
    const colors = priorityColor('unknown')
    expect(colors.bg).toBe('bg-canvas')
  })
})
