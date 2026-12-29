import { CircleCheck, CircleSlash, Clock, TriangleAlert } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { allergensOf, dietsOf } from '@/lib/menu-tags'
import { cn } from '@/lib/utils'
import type { MenuItem } from '../interfaces'

export function AvailabilityBadge({
  available,
  className,
}: {
  available: boolean
  className?: string
}) {
  return available ? (
    <Badge
      className={cn(
        'gap-1 bg-emerald-100 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300',
        className,
      )}
    >
      <CircleCheck className="h-3 w-3" /> Available
    </Badge>
  ) : (
    <Badge variant="secondary" className={cn('gap-1', className)}>
      <CircleSlash className="h-3 w-3" /> Unavailable
    </Badge>
  )
}

/** Tickets of a dish without a station would have nowhere to go. */
export function NoStationBadge() {
  return (
    <Badge className="gap-1 bg-amber-100 font-medium text-amber-900 hover:bg-amber-100 dark:bg-amber-950 dark:text-amber-300">
      <TriangleAlert className="h-3 w-3" /> No station
    </Badge>
  )
}

export function DietBadges({ item }: { item: MenuItem }) {
  return dietsOf(item).map(({ key, label, icon: Icon }) => (
    <Badge key={key} variant="secondary" className="gap-1 font-normal">
      <Icon className="h-3 w-3" /> {label}
    </Badge>
  ))
}

export function AllergenBadges({ item }: { item: MenuItem }) {
  return allergensOf(item).map(({ key, label, icon: Icon }) => (
    <Badge
      key={key}
      className="gap-1 bg-rose-100 font-medium text-rose-900 hover:bg-rose-100 dark:bg-rose-950 dark:text-rose-300"
    >
      <Icon className="h-3 w-3" /> {label}
    </Badge>
  ))
}

export function PrepTime({ minutes }: { minutes: number }) {
  if (minutes <= 0) return null
  return (
    <span className="inline-flex items-center gap-1">
      <Clock className="h-3.5 w-3.5" /> {minutes} min
    </span>
  )
}
