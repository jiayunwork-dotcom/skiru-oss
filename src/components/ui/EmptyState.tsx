interface EmptyStateProps {
  title: string
  description?: string
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <p className="text-4xl mb-3">📭</p>
      <p className="text-base font-semibold text-ink">{title}</p>
      {description && <p className="text-sm text-ink-muted mt-1">{description}</p>}
    </div>
  )
}
