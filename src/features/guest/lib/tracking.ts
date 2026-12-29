import {
  Ban,
  ChefHat,
  CircleCheck,
  Footprints,
  Inbox,
  type LucideIcon,
  PackageCheck,
} from 'lucide-react'

import type { TrackedOrder, TrackedStatus } from '../interfaces'

export const TRACK_META: Record<TrackedStatus, { label: string; icon: LucideIcon }> = {
  received: { label: 'Received', icon: Inbox },
  preparing: { label: 'Being prepared', icon: ChefHat },
  ready: { label: 'Ready', icon: PackageCheck },
  on_the_way: { label: 'On its way', icon: Footprints },
  served: { label: 'Served', icon: CircleCheck },
  cancelled: { label: 'Cancelled', icon: Ban },
}

/** The way every part of an order goes. */
export const TRACK_STEPS: TrackedStatus[] = ['received', 'preparing', 'ready', 'on_the_way', 'served']

export const isFinished = (order: TrackedOrder) =>
  order.status === 'cancelled' ||
  order.status === 'completed' ||
  order.parts.every((p) => p.status === 'served' || p.status === 'cancelled')

/** The one sentence a guest wants: what is happening right now. */
export function headline(order: TrackedOrder): { status: TrackedStatus; title: string; text: string } {
  const live = order.parts.filter((p) => p.status !== 'cancelled')
  const has = (status: TrackedStatus) => live.some((p) => p.status === status)
  if (order.status === 'cancelled' || live.length === 0) {
    return {
      status: 'cancelled',
      title: 'This order was cancelled',
      text: 'If you did not expect this, please ask a member of staff.',
    }
  }
  if (order.awaiting_payment) {
    return {
      status: 'received',
      title: 'Please pay first',
      text: 'Pay a member of staff, and we start on your order right away.',
    }
  }
  if (live.every((p) => p.status === 'served')) {
    return { status: 'served', title: 'Enjoy', text: 'Everything has been brought to you.' }
  }
  if (has('on_the_way')) {
    return { status: 'on_the_way', title: 'On its way to you', text: 'A waiter is bringing it now.' }
  }
  if (live.every((p) => p.status === 'ready' || p.status === 'served')) {
    return { status: 'ready', title: 'Your order is ready', text: 'A waiter will bring it in a moment.' }
  }
  if (has('preparing') || has('ready') || has('served')) {
    return { status: 'preparing', title: 'Being prepared', text: 'We are working on your order.' }
  }
  return { status: 'received', title: 'We have your order', text: 'It will be started shortly.' }
}

/** The small print under the total: what is left for the guest to do. */
export function footnote(order: TrackedOrder): string {
  if (order.status === 'completed') return 'Everything is paid. Thank you.'
  if (order.status === 'cancelled') return 'There is nothing to pay for this order.'
  if (isFinished(order)) return 'You pay with a member of staff.'
  return 'This page updates by itself. Keep it open or come back any time.'
}
