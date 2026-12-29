import type { QueryClient } from '@tanstack/react-query'

import { orderService } from '@/features/orders/api/order.service'
import type { Order } from '@/features/orders/interfaces'
import { placeOf, tableTitle } from '@/features/orders/lib/format'
import { awaitsPayment, isUndelivered } from '@/features/orders/lib/status'
import type { NotificationItem } from '@/features/notifications/interfaces'
import { statusOf } from '@/lib/api-error'
import { queryKeys } from '@/lib/query-keys'

export interface Destination {
  to: string
  search?: Record<string, string>
  /** Said when there is nothing left to do about the notification. */
  notice?: { title: string; description?: string }
}

const text = (value: unknown) => (typeof value === 'string' && value ? value : undefined)

const orderIdOf = (item: NotificationItem) =>
  text(item.metadata?.order_id) ?? item.web_link?.match(/^\/orders\/([0-9a-f-]{36})/)?.[1]

/** Why an order needs nobody any more, or undefined while it does. */
function overBecause(order: Order, kind?: string): Destination['notice'] {
  const place = placeOf(order)
  if (order.status === 'cancelled') {
    return { title: 'This order was cancelled', description: `Nothing to do for ${place}.` }
  }
  if (kind === 'payment_due') {
    return awaitsPayment(order)
      ? undefined
      : { title: 'Already taken care of', description: `${place} no longer waits for payment.` }
  }
  const tickets = order.tickets ?? []
  if (tickets.length > 0 && !tickets.some(isUndelivered)) {
    return { title: 'Already done', description: `${place} was served.` }
  }
  return undefined
}

async function boardDestination(client: QueryClient, orderId: string): Promise<Destination> {
  const page: Destination = { to: `/orders/${orderId}` }
  const board = await client.fetchQuery({
    queryKey: queryKeys.orders.board,
    queryFn: orderService.board,
    staleTime: 0,
  })
  const mine = board.tickets.filter((t) => t.order_id === orderId)
  if (mine.length > 0) {
    const waiting = mine.every((t) => t.status === 'ready')
    return {
      to: '/board',
      search: { order: orderId },
      notice: waiting
        ? { title: 'Already done', description: 'It is ready and waiting to be collected.' }
        : undefined,
    }
  }
  const order = await fetchOrder(client, orderId)
  return {
    ...page,
    notice: overBecause(order) ?? {
      title: 'Your part is already done',
      description: `The rest of the order for ${placeOf(order)} is still on its way.`,
    },
  }
}

const fetchOrder = (client: QueryClient, id: string) =>
  client.fetchQuery({
    queryKey: queryKeys.orders.detail(id),
    queryFn: () => orderService.get(id),
    staleTime: 0,
  })

async function callDestination(client: QueryClient, item: NotificationItem): Promise<Destination> {
  const id = text(item.metadata?.call_id)
  if (!id) return { to: '/calls' }
  const calls = await client.fetchQuery({
    queryKey: [...queryKeys.orders.calls, 'all'],
    queryFn: () => orderService.listCalls(true),
    staleTime: 0,
  })
  const call = calls.find((c) => c.id === id)
  if (call && call.status !== 'resolved') return { to: '/calls' }
  return {
    to: '/calls',
    notice: {
      title: 'Already taken care of',
      description: call && `Somebody has been to ${tableTitle(call.table_label)}.`,
    },
  }
}

/**
 * Where a notification leads now. What it is about may have moved on since it
 * was sent, so its current state is looked up first.
 */
export async function destinationOf(
  client: QueryClient,
  item: NotificationItem,
): Promise<Destination | null> {
  if (!item.web_link) return null
  const plain: Destination = { to: item.web_link }
  const orderId = orderIdOf(item)
  try {
    if (item.web_link.startsWith('/calls')) return await callDestination(client, item)
    if (!orderId) return plain
    if (item.web_link.startsWith('/board')) return await boardDestination(client, orderId)
    if (item.web_link.startsWith('/orders')) {
      return { ...plain, notice: overBecause(await fetchOrder(client, orderId), item.kind) }
    }
  } catch (err) {
    if (statusOf(err) === 404) {
      return {
        to: item.web_link.startsWith('/board') ? '/board' : '/orders',
        notice: { title: 'This order no longer exists' },
      }
    }
    // Offline or refused: the page itself explains it better.
  }
  return plain
}
