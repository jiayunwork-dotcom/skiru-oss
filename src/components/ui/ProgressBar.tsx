interface ProgressBarProps {
  value: number   // 0–100
  height?: number // px
  className?: string
  color?: string  // override auto-color
}

function autoColor(value: number): string {
  if (value >= 70) return 'linear-gradient(90deg, #22C55E, #4ADE80)'
  if (value >= 40) return 'linear-gradient(90deg, #F59E0B, #FBBF24)'
  if (value >= 20) return 'linear-gradient(90deg, #F97316, #FB923C)'
  return 'linear-gradient(90deg, #EF4444, #F87171)'
}

export function ProgressBar({ value, height = 8, className = '', color }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value))

  return (
    <div
      className={`w-full rounded-full overflow-hidden bg-border-light ${className}`}
      style={{ height }}
    >
      <div
        className="h-full rounded-full transition-all duration-300"
        style={{ width: `${clamped}%`, background: color ?? autoColor(clamped) }}
      />
    </div>
  )
}
