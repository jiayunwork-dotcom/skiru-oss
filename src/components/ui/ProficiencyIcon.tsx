import { useId } from 'react'
import type { ProficiencyLevel } from '../../lib/types'

interface ProficiencyIconProps {
  level: ProficiencyLevel
  targetLevel?: number // role requirement level (shows dashed ring on this circle)
  currentLevel?: number // employee's actual level (used to determine ring color)
  size?: number
  className?: string
}

export function ProficiencyIcon({ level, targetLevel, currentLevel, size = 24, className = '' }: ProficiencyIconProps) {
  const id = useId()
  const cx = size / 2
  const cy = size / 2
  const r = size * 0.4

  const circleStroke = '#CBD5E1' // border-light equivalent
  const fillColor = '#4361EE'    // accent color
  const hasTarget = targetLevel != null && targetLevel > 0
  const actualLevel = currentLevel ?? level
  const meetsTarget = hasTarget && actualLevel >= targetLevel!
  const targetRingColor = meetsTarget ? '#22C55E' : '#EF4444' // green if met, red if gap

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={className}
      aria-label={`Proficiency level ${level}${hasTarget ? `, target ${targetLevel}` : ''}`}
      role="img"
    >
      {/* Target ring — dashed outer circle showing required level */}
      {hasTarget && (
        <circle
          cx={cx}
          cy={cy}
          r={r + 3}
          fill="none"
          stroke={targetRingColor}
          strokeWidth={1.5}
          strokeDasharray="3 2"
          opacity={0.7}
        />
      )}

      {/* Background circle */}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={circleStroke} strokeWidth={1.5} />

      {level === 0 && (
        // Plus icon (no proficiency)
        <>
          <line x1={cx} y1={cy - r * 0.5} x2={cx} y2={cy + r * 0.5} stroke={circleStroke} strokeWidth={1.5} strokeLinecap="round" />
          <line x1={cx - r * 0.5} y1={cy} x2={cx + r * 0.5} y2={cy} stroke={circleStroke} strokeWidth={1.5} strokeLinecap="round" />
        </>
      )}

      {level === 1 && (
        // Horizontal stripes (beginner) — 3 lines inside circle, clipped
        <>
          <defs>
            <clipPath id={`${id}-clip1`}>
              <circle cx={cx} cy={cy} r={r - 0.5} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${id}-clip1)`} fill={fillColor}>
            <rect x={cx - r} y={cy - r * 0.6} width={r * 2} height={r * 0.3} />
            <rect x={cx - r} y={cy - r * 0.1} width={r * 2} height={r * 0.3} />
            <rect x={cx - r} y={cy + r * 0.4} width={r * 2} height={r * 0.3} />
          </g>
        </>
      )}

      {level === 2 && (
        // Vertical half-fill (left half filled)
        <path
          d={`M${cx},${cy} L${cx},${cy - r} A${r},${r} 0 0,1 ${cx},${cy + r} Z`}
          fill={fillColor}
        />
      )}

      {level === 3 && (
        // Three-quarter arc fill
        <path
          d={`M${cx},${cy} L${cx},${cy - r} A${r},${r} 0 1,1 ${cx - r},${cy} Z`}
          fill={fillColor}
        />
      )}

      {level === 4 && (
        // Full circle
        <circle cx={cx} cy={cy} r={r} fill={fillColor} />
      )}
    </svg>
  )
}
