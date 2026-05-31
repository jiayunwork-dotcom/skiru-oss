import { useState, useRef, type ReactNode } from 'react'

interface TooltipProps {
  content: ReactNode
  children: ReactNode
  className?: string
}

export function Tooltip({ content, children, className = '' }: TooltipProps) {
  const [visible, setVisible] = useState(false)
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const show = () => {
    clearTimeout(timeout.current)
    timeout.current = setTimeout(() => setVisible(true), 300)
  }

  const hide = () => {
    clearTimeout(timeout.current)
    setVisible(false)
  }

  return (
    <div className={`relative inline-flex ${className}`} onMouseEnter={show} onMouseLeave={hide}>
      {children}
      {visible && (
        <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 rounded-lg bg-ink text-white text-xs leading-relaxed shadow-lg max-w-[240px] whitespace-normal break-words pointer-events-none animate-tooltip">
          {content}
        </div>
      )}
    </div>
  )
}
