import { StatCard, type StatCardProps } from './stat-card'
import { cn } from '@/lib/utils'

/**
 * Responsive grid of StatCards for the top of every listing/overview page.
 * Pass the same `loading` while data is fetching so all cards show skeletons.
 */
export function StatGrid({
  stats,
  loading,
  columns = 4,
  className,
}: {
  stats: Omit<StatCardProps, 'loading'>[]
  loading?: boolean
  columns?: 2 | 3 | 4
  className?: string
}) {
  const cols =
    columns === 2
      ? ''
      : columns === 3
        ? 'lg:grid-cols-3'
        : 'lg:grid-cols-4'

  return (
    <div className={cn('grid grid-cols-2 gap-3 sm:gap-4', cols, className)}>
      {stats.map((s) => (
        <StatCard key={s.label} {...s} loading={loading} />
      ))}
    </div>
  )
}
