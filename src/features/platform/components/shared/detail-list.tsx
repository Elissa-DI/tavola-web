/** Label/value pairs in a summary card. */
export function DetailList({ children }: { children: React.ReactNode }) {
  return <dl className="divide-y text-sm">{children}</dl>
}

export function DetailItem({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words text-right font-medium">{children}</dd>
    </div>
  )
}
