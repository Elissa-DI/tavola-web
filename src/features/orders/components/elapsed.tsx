import { Clock, TriangleAlert } from 'lucide-react'

import { cn } from '@/lib/utils'
import { formatMinutes, minutesSince } from '../lib/format'

/** How long something has waited; turns red past the limit. */
export function Elapsed({ since, now, limit, className }: { since: string; now: number; limit?: number; className?: string }) {
  const minutes = minutesSince(since, now)
  const late = limit !== undefined && minutes >= limit
  const Icon = late ? TriangleAlert : Clock
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-sm font-semibold tabular-nums',
        late ? 'bg-rose-500/15 text-rose-700 dark:text-rose-400' : 'bg-muted text-muted-foreground',
        className,
      )}
    >
      <Icon className="size-3.5" />
      {formatMinutes(minutes)}
      {late && <span className="sr-only"> late</span>}
    </span>
  )
}
