import {
  Ban,
  BellRing,
  CheckCheck,
  ChefHat,
  CircleDot,
  Clock,
  Flame,
  Footprints,
  type LucideIcon,
  PackageCheck,
  ShoppingBag,
  Store,
  Utensils,
  UtensilsCrossed,
  Wallet,
  Zap,
} from 'lucide-react'

import type {
  Order,
  OrderStatus,
  OrderType,
  ServeTiming,
  Ticket,
  TicketStatus,
  WaiterCallStatus,
} from '../interfaces'

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; icon: LucideIcon; badge: string }
> = {
  open: { label: 'New', icon: CircleDot, badge: 'bg-sky-500/15 text-sky-700 dark:text-sky-400' },
  in_progress: {
    label: 'Preparing',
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

/** Placed, but the stations get it only once it is paid. */
export const awaitsPayment = (o: Order) =>
  o.pay_first && !o.released_at && o.status !== 'cancelled' && o.status !== 'completed'

/** What to call an order's state: payment comes before anything else. */
export const orderStatusMeta = (o: Order) =>
  awaitsPayment(o)
    ? {
        label: 'Waiting for payment',
        icon: Wallet,
        badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
      }
    : ORDER_STATUS_META[o.status]

export const TICKET_STATUS_META: Record<
  TicketStatus,
  { label: string; icon: LucideIcon; badge: string }
> = {
  queued: {
    label: 'New',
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
  remote: { label: 'Coming later', icon: PackageCheck },
}

/** Asked with each order where the venue lets guests decide when they pay. */
export const PAY_OPTIONS: { value: 'after' | 'first'; label: string; hint: string; icon: LucideIcon }[] = [
  { value: 'after', label: 'Later', hint: 'Prepared now, paid any time', icon: Utensils },
  { value: 'first', label: 'Now', hint: 'Prepared once paid', icon: Wallet },
]

/** "Drinks now, or with the food?" */
export const DRINKS_OPTIONS: { value: ServeTiming; label: string; icon: LucideIcon }[] = [
  { value: 'immediate', label: 'As soon as ready', icon: Zap },
  { value: 'with_order', label: 'With the food', icon: UtensilsCrossed },
]

export const CALL_STATUS_META: Record<
  WaiterCallStatus,
  { label: string; icon: LucideIcon; badge: string }
> = {
  pending: {
    label: 'Waiting',
    icon: BellRing,
    badge: 'bg-rose-500/15 text-rose-700 dark:text-rose-400',
  },
  acknowledged: {
    label: 'On the way',
    icon: Footprints,
    badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
  },
  resolved: { label: 'Done', icon: CheckCheck, badge: 'bg-muted text-muted-foreground' },
}

/** Still has to reach the guest. */
export const isUndelivered = (t: Ticket) => t.status !== 'served' && t.status !== 'cancelled'

/** Ready, but kept back until the rest of the order is. */
export const isHeld = (t: Ticket) =>
  t.status === 'ready' && t.serve_timing === 'with_order' && !t.assigned_waiter_id

/** Minutes a ticket may take before it counts as late, when no dish says. */
const DEFAULT_PREP_MINUTES = 15

export const prepLimit = (t: Ticket) => t.est_prep_minutes || DEFAULT_PREP_MINUTES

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
