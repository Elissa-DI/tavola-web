import {
  Ban,
  CheckCheck,
  ChefHat,
  CircleDot,
  Clock,
  Flame,
  type LucideIcon,
  PackageCheck,
  ShoppingBag,
  Store,
  Utensils,
} from 'lucide-react'

import type {
  OrderStatus,
  OrderType,
  TicketStatus,
} from '../interfaces'

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; icon: LucideIcon; badge: string }
> = {
  open: { label: 'Open', icon: CircleDot, badge: 'bg-sky-500/15 text-sky-700 dark:text-sky-400' },
  in_progress: {
    label: 'In progress',
    icon: Flame,
    badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
  },
  ready: {
    label: 'Ready',
    icon: PackageCheck,
    badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
  },
  served: {
    label: 'Served',
    icon: Utensils,
    badge: 'bg-primary/15 text-primary',
  },
  completed: {
    label: 'Completed',
    icon: CheckCheck,
    badge: 'bg-muted text-muted-foreground',
  },
  cancelled: {
    label: 'Cancelled',
    icon: Ban,
    badge: 'bg-rose-500/15 text-rose-700 dark:text-rose-400',
  },
}

export const TICKET_STATUS_META: Record<
  TicketStatus,
  { label: string; icon: LucideIcon; badge: string }
> = {
  queued: {
    label: 'Queued',
    icon: Clock,
    badge: 'bg-sky-500/15 text-sky-700 dark:text-sky-400',
  },
  preparing: {
    label: 'Preparing',
    icon: ChefHat,
    badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
  },
  ready: {
    label: 'Ready',
    icon: PackageCheck,
    badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
  },
  served: {
    label: 'Served',
    icon: Utensils,
    badge: 'bg-primary/15 text-primary',
  },
  cancelled: {
    label: 'Cancelled',
    icon: Ban,
    badge: 'bg-rose-500/15 text-rose-700 dark:text-rose-400',
  },
}

export const ORDER_TYPE_META: Record<
  OrderType,
  { label: string; icon: LucideIcon }
> = {
  dine_in: { label: 'Dine-in', icon: Store },
  takeaway: { label: 'Takeaway', icon: ShoppingBag },
  remote: { label: 'Remote', icon: PackageCheck },
}

/**
 * The next forward ticket transition the UI offers, mirroring the backend's
 * CanTransitionTicket (forward-only through prep stages).
 */
export function nextTicketStatus(status: TicketStatus): TicketStatus | null {
  switch (status) {
    case 'queued':
      return 'preparing'
    case 'preparing':
      return 'ready'
    case 'ready':
      return 'served'
    default:
      return null
  }
}

/** Whether a ticket can still be cancelled (any non-terminal state). */
export function canCancelTicket(status: TicketStatus): boolean {
  return status !== 'served' && status !== 'cancelled'
}
