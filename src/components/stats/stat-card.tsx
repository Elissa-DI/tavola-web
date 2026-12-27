import type { LucideIcon } from 'lucide-react'
import { TrendingDown, TrendingUp } from 'lucide-react'

import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

export type StatAccent = 'primary' | 'champagne' | 'emerald' | 'amber' | 'rose' | 'sky'

const ACCENT: Record<StatAccent, string> = {
  primary: 'bg-primary/10 text-primary',
  champagne: 'bg-champagne/40 text-champagne-foreground dark:bg-champagne/15 dark:text-champagne',
  emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  rose: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  sky: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
}

export interface StatCardProps {
  label: string
  value: React.ReactNode
  icon: LucideIcon
  hint?: string
  accent?: StatAccent
  /** e.g. +12% vs last week. Positive → up/emerald, negative → down/rose. */
  trend?: { value: string; direction: 'up' | 'down' | 'neutral' }
  loading?: boolean
  className?: string
}

/**
 * THE single global stat card. Every listing/overview screen uses this — never
 * a bespoke stat tile. Icon in a tinted square, big value, optional hint/trend.
 */
export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  accent = 'primary',
  trend,
  loading,
  className,
}: StatCardProps) {
  return (
    <Card className={cn('p-4 sm:p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="truncate text-sm font-medium text-muted-foreground">{label}</p>
          {loading ? (
            <Skeleton className="mt-1 h-8 w-20" />
          ) : (
            <p className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{value}</p>
          )}
          {hint && !loading && (
            <p className="truncate text-xs text-muted-foreground">{hint}</p>
          )}
        </div>
        <span
          className={cn(
            'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 sm:rounded-xl',
            ACCENT[accent],
          )}
        >
          <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
        </span>
      </div>
      {trend && !loading && (
        <div
          className={cn(
            'mt-3 inline-flex items-center gap-1 text-xs font-medium',
            trend.direction === 'up' && 'text-emerald-700 dark:text-emerald-400',
            trend.direction === 'down' && 'text-rose-700 dark:text-rose-400',
            trend.direction === 'neutral' && 'text-muted-foreground',
          )}
        >
          {trend.direction === 'up' && <TrendingUp className="h-3.5 w-3.5" />}
          {trend.direction === 'down' && <TrendingDown className="h-3.5 w-3.5" />}
          {trend.value}
        </div>
      )}
    </Card>
  )
}
