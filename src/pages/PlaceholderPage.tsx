interface PlaceholderPageProps {
  title: string
}

export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <p className="text-5xl mb-4">🚧</p>
      <h1 className="text-2xl font-bold text-ink">{title}</h1>
      <p className="text-sm text-ink-muted mt-2">This feature is on the roadmap.</p>
    </div>
  )
}
