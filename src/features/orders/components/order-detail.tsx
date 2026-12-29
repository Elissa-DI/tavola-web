import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowLeft,
  Ban,
  ChefHat,
  CircleCheck,
  Clock,
  NotebookPen,
  Phone,
  Plus,
  RefreshCw,
  Smartphone,
  User,
  Utensils,
} from 'lucide-react'
import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useStations } from '@/features/stations'
import { getApiErrorMessage } from '@/lib/api-error'
import { hasPermission } from '@/lib/access-control'
import { cn } from '@/lib/utils'
import { usePermissions } from '@/store/store.hooks'
import { useBoard, useCancelOrder, useOrder } from '../hooks/use-orders'
import { useTicketActions } from '../hooks/use-ticket-actions'
import type { Order, Ticket, TicketStatus } from '../interfaces'
import { formatCents, formatTime, orderCode, placeOf } from '../lib/format'
import {
  awaitsPayment,
  canCancelTicket,
  DRINKS_OPTIONS,
  isUndelivered,
  nextTicketStatus,
  ORDER_TYPE_META,
  orderStatusMeta,
} from '../lib/status'
import { ItemDetails } from './item-details'
import { OrderNextSteps } from './order-next-steps'
import { TicketProgress } from './ticket-progress'

const NEXT_ACTION: Partial<Record<TicketStatus, { label: string; icon: typeof ChefHat }>> = {
  preparing: { label: 'Start preparing', icon: ChefHat },
  ready: { label: 'Done', icon: CircleCheck },
  served: { label: 'Mark as served', icon: Utensils },
}

function Fact({ icon: Icon, children }: { icon: typeof Clock; children: ReactNode }) {
  return (
    <li className="flex min-w-0 items-center gap-2">
      <Icon className="size-4 shrink-0 text-muted-foreground" />
      <span className="min-w-0 break-words">{children}</span>
    </li>
  )
}

interface TicketCardProps {
  ticket: Ticket
  order: Order
  actions: ReturnType<typeof useTicketActions>
}

function TicketCard({ ticket, order, actions }: TicketCardProps) {
  const perms = usePermissions()
  const manages = hasPermission(perms, 'stations.manage')
  const serves = hasPermission(perms, 'orders.create')
  const canCancel = hasPermission(perms, 'orders.cancel')
  const stationsQuery = useStations(manages && !ticket.station_id)
  const stations = (stationsQuery.data ?? []).filter((s) => s.active)

  const live = isUndelivered(ticket)
  const next = nextTicketStatus(ticket.status)
  // The same rule as on the board: a station moves its own tickets, managers all of them.
  const prepares = hasPermission(perms, 'stations.view') && hasPermission(perms, 'orders.update')
  const board = useBoard(prepares && !manages && live).data
  const worksHere = !!board?.stations.some((s) => s.id === ticket.station_id)
  const allowed = manages || (next === 'served' ? serves : worksHere)
  const action = next && allowed && !awaitsPayment(order) ? NEXT_ACTION[next] : undefined
  const mixed = (order.tickets ?? []).length > 1
  const canTime = live && mixed && !ticket.assigned_waiter_id && (serves || manages) &&
    ticket.station_kind === 'bar'

  return (
    <article className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <header className="flex items-start justify-between gap-3">
        <h2 className="break-words text-lg font-semibold">{ticket.station_name || 'No station yet'}</h2>
        {canCancel && canCancelTicket(ticket.status) && order.status !== 'completed' && (
          <Button
            size="sm"
            variant="ghost"
            className="-mr-2 -mt-1 text-destructive hover:text-destructive"
            disabled={actions.pending}
            onClick={() => void actions.cancel(ticket)}
          >
            <Ban /> Cancel
          </Button>
        )}
      </header>

      <ul className={cn('space-y-2', ticket.status === 'cancelled' && 'text-muted-foreground line-through')}>
        {(ticket.items ?? []).map((item) => (
          <li key={item.id} className="flex items-start justify-between gap-3">
            <ItemDetails item={item} />
            <span className="shrink-0 tabular-nums text-muted-foreground">
              {formatCents(item.line_total_cents, order.currency)}
            </span>
          </li>
        ))}
      </ul>

      {(action || canTime || (manages && !ticket.station_id && live)) && (
        <div className="space-y-2">
          {manages && !ticket.station_id && live && (
            <Select
              value=""
              disabled={actions.pending}
              onValueChange={(id) =>
                void actions.route(ticket, id, stations.find((s) => s.id === id)?.name ?? 'the station')
              }
            >
              <SelectTrigger className="h-11" aria-label="Station for this ticket">
                <SelectValue placeholder="Choose who prepares this" />
              </SelectTrigger>
              <SelectContent>
                {stations.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {canTime && (
            <div role="radiogroup" aria-label="When to serve the drinks" className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
              {DRINKS_OPTIONS.map(({ value, label, icon: Icon }) => {
                const on = ticket.serve_timing === value
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={actions.pending}
                    onClick={() => !on && void actions.changeTiming(ticket, value)}
                    className={cn(
                      'flex h-10 items-center justify-center gap-1.5 rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      on ? 'bg-card shadow-sm' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <Icon className="size-4" /> {label}
                  </button>
                )
              })}
            </div>
          )}
          {action && next && (
            <Button
              className="h-11 w-full"
              variant={worksHere ? 'default' : 'outline'}
              disabled={actions.pending}
              onClick={() => void actions.advance(ticket, next)}
            >
              <action.icon /> {action.label}
            </Button>
          )}
        </div>
      )}

      <div className="border-t pt-4">
        <TicketProgress ticket={ticket} />
      </div>
    </article>
  )
}

const BackButton = () => (
  <Button variant="outline" asChild>
    <Link to="/orders">
      <ArrowLeft /> Orders
    </Link>
  </Button>
)

export function OrderDetail({ orderId }: { orderId: string }) {
  const perms = usePermissions()
  const canCreate = hasPermission(perms, 'orders.create')
  const canCancel = hasPermission(perms, 'orders.cancel')
  const confirm = useConfirm()

  const orderQuery = useOrder(orderId)
  const cancelOrder = useCancelOrder()
  const actions = useTicketActions(orderId)
  const order = orderQuery.data

  if (orderQuery.isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Order" description="Loading the order" actions={<BackButton />} />
        <Skeleton className="h-28 rounded-xl" />
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="space-y-6">
        <PageHeader title="Order" actions={<BackButton />} />
        <div className="flex flex-col items-center gap-3 rounded-xl border bg-card px-4 py-16 text-center text-sm text-muted-foreground">
          {getApiErrorMessage(orderQuery.error, 'Could not load this order')}
          <Button variant="outline" onClick={() => void orderQuery.refetch()}>
            <RefreshCw /> Try again
          </Button>
        </div>
      </div>
    )
  }

  const status = orderStatusMeta(order)
  const type = ORDER_TYPE_META[order.type]
  const tickets = order.tickets ?? []
  const cancellable = !['served', 'completed', 'cancelled'].includes(order.status)
  const partlyServed = tickets.some((t) => t.status === 'served')

  const cancelWholeOrder = async () => {
    const ok = await confirm({
      title: `Cancel the order for ${placeOf(order)}?`,
      description: partlyServed
        ? 'What was already served stays on the bill. Everything else stops. This cannot be undone.'
        : 'The stations stop working on it. This cannot be undone.',
      tone: 'destructive',
      confirmLabel: 'Cancel order',
      cancelLabel: 'Keep order',
    })
    if (!ok) return
    try {
      await cancelOrder.mutateAsync({ id: order.id })
      toast.success('Order cancelled')
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not cancel the order'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={placeOf(order)}
        description={`Order ${orderCode(order.id)}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <BackButton />
            {canCancel && cancellable && (
              <Button
                variant="outline"
                className="text-destructive hover:text-destructive"
                onClick={() => void cancelWholeOrder()}
                disabled={cancelOrder.isPending}
              >
                <Ban /> Cancel order
              </Button>
            )}
            {canCreate && order.table_id && order.status !== 'cancelled' && (
              <Button variant="outline" asChild>
                <Link to="/orders/new" search={{ table: order.table_id }}>
                  <Plus /> Order more
                </Link>
              </Button>
            )}
          </div>
        }
      />

      <OrderNextSteps order={order} />

      <section className="space-y-4 rounded-xl border bg-card p-5" aria-label="Summary">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Badge className={cn('gap-1.5 px-3 py-1.5 text-sm hover:opacity-90', status.badge)}>
            <status.icon className="size-4" /> {status.label}
          </Badge>
          <p className="font-display text-3xl font-semibold tabular-nums">
            {formatCents(order.subtotal_cents, order.currency)}
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Fact icon={type.icon}>{type.label}</Fact>
          <Fact icon={Clock}>{formatTime(order.placed_at)}</Fact>
          {order.source === 'guest' ? (
            <Fact icon={Smartphone}>Ordered by the guest from the QR menu</Fact>
          ) : (
            order.created_by_name && <Fact icon={User}>Taken by {order.created_by_name}</Fact>
          )}
          {order.guest_name && <Fact icon={User}>Guest: {order.guest_name}</Fact>}
          {order.guest_phone && (
            <Fact icon={Phone}>
              <a href={`tel:${order.guest_phone.replace(/[^\d+]/g, '')}`} className="hover:underline">
                {order.guest_phone}
              </a>
            </Fact>
          )}
          {order.eta_at && order.type === 'remote' && (
            <Fact icon={Clock}>Expected ready {formatTime(order.eta_at)}</Fact>
          )}
        </ul>
        {order.notes && (
          <p className="flex items-start gap-2 rounded-lg bg-champagne px-3 py-2 text-sm font-medium text-champagne-foreground">
            <NotebookPen className="mt-0.5 size-4 shrink-0" /> {order.notes}
          </p>
        )}
        {order.cancel_reason && (
          <p className="text-sm text-destructive">Cancelled because: {order.cancel_reason}</p>
        )}
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        {tickets.map((ticket) => (
          <TicketCard key={ticket.id} ticket={ticket} order={order} actions={actions} />
        ))}
      </div>
    </div>
  )
}
