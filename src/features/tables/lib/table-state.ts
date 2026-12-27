import {
  Armchair,
  BadgeCheck,
  CalendarClock,
  CircleDollarSign,
  type LucideIcon,
  Utensils,
  Wrench,
} from 'lucide-react'

import type { StatAccent } from '@/components/stats'
import type { TableState } from '../interfaces'

export const STATE_META: Record<
  TableState,
  { label: string; icon: LucideIcon; accent: StatAccent; badge: string }
> = {
  available: {
    label: 'Available',
    icon: BadgeCheck,
    accent: 'emerald',
    badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
  },
  booked: {
    label: 'Booked',
    icon: CalendarClock,
    accent: 'sky',
    badge: 'bg-sky-500/15 text-sky-700 dark:text-sky-400',
  },
  seated: {
    label: 'Seated',
    icon: Armchair,
    accent: 'amber',
    badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
  },
  ordering: {
    label: 'Ordering',
    icon: Utensils,
    accent: 'primary',
    badge: 'bg-primary/15 text-primary',
  },
  bill_requested: {
    label: 'Bill requested',
    icon: CircleDollarSign,
    accent: 'champagne',
    badge: 'bg-champagne/50 text-champagne-foreground',
  },
  out_of_service: {
    label: 'Out of service',
    icon: Wrench,
    accent: 'rose',
    badge: 'bg-rose-500/15 text-rose-700 dark:text-rose-400',
  },
}
