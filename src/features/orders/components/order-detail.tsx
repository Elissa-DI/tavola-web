import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowLeft,
  Ban,
  ChefHat,
  CircleCheck,
  Clock,
  MapPin,
  NotebookPen,
  Play,
  Receipt,
  Send,
  Utensils,
} from 'lucide-react'
import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { CreateInvoiceDialog } from '@/features/invoices/components/invoice-action-dialogs'
import { useInvoices } from '@/features/invoices/hooks/use-invoices'
import { useStations } from '@/features/stations'
import { useTables } from '@/features/tables'
import { cn } from '@/lib/utils'
import { getApiErrorMessage } from '@/lib/api-error'
import { hasPermission } from '@/lib/access-control'
import { usePermissions } from '@/store/store.hooks'
import {
  useCancelOrder,
  useOrder,
  useSetServeTiming,
  useSetTicketStatus,
} from '../hooks/use-orders'
import type { ServeTiming, Ticket, TicketStatus } from '../interfaces'
import { formatCents, formatTime, orderCode } from '../lib/format'
import {
  canCancelTicket,
  nextTicketStatus,
  ORDER_STATUS_META,
  ORDER_TYPE_META,
  TICKET_STATUS_META,
} from '../lib/status'
import { ItemDetails } from './item-details'

const NEXT_ACTION: Record<string, { label: string; icon: typeof Play }> = {
  preparing: { label: 'Start preparing', icon: Play },
  ready: { label: 'Mark ready', icon: CircleCheck },
  served: { label: 'Mark served', icon: Send },
}

interface Props {
  orderId: string
}

export function OrderDetail({ orderId }: Props) {
  const perms = usePermissions()
  const canUpdate = hasPermission(perms, 'orders.update')
  const canCancel = hasPermission(perms, 'orders.cancel')
  const canBill = hasPermission(perms, 'invoices.manage')
  const canSeeInvoices = hasPermission(perms, 'invoices.view')
  const confirm = useConfirm()
  const [billing, setBilling] = useState(false)

  const orderQuery = useOrder(orderId)
  const stationsQuery = useStations()
  const cancelOrder = useCancelOrder()
  const setTicketStatus = useSetTicketStatus(orderId)
  const setServeTiming = useSetServeTiming(orderId)

  const invoicesQuery = useInvoices({}, canSeeInvoices)
  // An order has at most one live invoice; a voided one can be replaced.
  const invoice = invoicesQuery.data?.find((i) => i.order_id === orderId && i.status !== 'void')

  const order = orderQuery.data
  const tablesQuery = useTables(hasPermission(perms, 'tables.view') && !!order?.table_id)
  const table = tablesQuery.data?.find((t) => t.id === order?.table_id)
  const stationName = useMemo(() => {
    const map = new Map((stationsQuery.data ?? []).map((s) => [s.id, s.name]))
    return (id?: string | null) => (id ? (map.get(id) ?? 'Station') : 'Unassigned')
  }, [stationsQuery.data])

  const advanceTicket = async (ticket: Ticket, status: TicketStatus) => {
    try {
      await setTicketStatus.mutateAsync({ id: ticket.id, status })
      toast.success(`Ticket ${TICKET_STATUS_META[status].label.toLowerCase()}`)
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not update the ticket'))
    }
  }

  const cancelTicket = async (ticket: Ticket) => {
    const ok = await confirm({
      title: 'Cancel this ticket?',
      description: `Cancels the ${stationName(ticket.station_id)} ticket for this order.`,
      tone: 'destructive',
      confirmLabel: 'Cancel ticket',
      cancelLabel: 'Keep',
    })
    if (!ok) return
    await advanceTicket(ticket, 'cancelled')
  }

  const changeTiming = async (ticket: Ticket, timing: ServeTiming) => {
    try {
      await setServeTiming.mutateAsync({ id: ticket.id, timing })
      toast.success('Serve timing updated')
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not update serve timing'))
    }
  }

  const cancelWholeOrder = async () => {
    if (!order) return
    const ok = await confirm({
      title: `Cancel order ${orderCode(order.id)}?`,
      description: 'This cancels the order and all its open tickets. This cannot be undone.',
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

  const backButton = (
    <Button variant="outline" asChild>
      <Link to="/orders">
        <ArrowLeft className="h-4 w-4" /> Orders
      </Link>
    </Button>
  )

  if (orderQuery.isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Order" description="Loading order details…" actions={backButton} />
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    )
  }

  if (orderQuery.isError || !order) {
    return (
      <div className="space-y-6">
        <PageHeader title="Order" actions={backButton} />
        <Card>
          <CardContent className="py-16 text-center text-sm text-destructive">
            {getApiErrorMessage(orderQuery.error, 'Could not load this order.')}
          </CardContent>
        </Card>
      </div>
    )
  }

  const statusMeta = ORDER_STATUS_META[order.status]
  const StatusIcon = statusMeta.icon
  const typeMeta = ORDER_TYPE_META[order.type]
  const TypeIcon = typeMeta.icon
  const isTerminal = order.status === 'completed' || order.status === 'cancelled'
  const tickets = order.tickets ?? []
  const items = order.items ?? []

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Order ${orderCode(order.id)}`}
        description="Station tickets, service timing and order lifecycle."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {backButton}
            {canCancel && !isTerminal && (
              <Button
                variant="outline"
                className="text-destructive hover:text-destructive"
                onClick={cancelWholeOrder}
                disabled={cancelOrder.isPending}
              >
                <Ban className="h-4 w-4" /> Cancel order
              </Button>
            )}
            {invoice ? (
              <Button asChild>
                <Link to="/invoices/$invoiceId" params={{ invoiceId: invoice.id }}>
                  <Receipt className="h-4 w-4" /> View {invoice.number}
                </Link>
              </Button>
            ) : (
              canBill &&
              order.status !== 'cancelled' && (
                <Button onClick={() => setBilling(true)} disabled={invoicesQuery.isLoading}>
                  <Receipt className="h-4 w-4" /> Create invoice
                </Button>
              )
            )}
          </div>
        }
      />
      {canBill && (
        <CreateInvoiceDialog open={billing} onOpenChange={setBilling} order={order} />
      )}

      {/* Summary */}
      <Card>
        <CardContent className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Status</p>
            <Badge className={cn('gap-1 hover:opacity-90', statusMeta.badge)}>
              <StatusIcon className="h-3 w-3" /> {statusMeta.label}
            </Badge>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Type</p>
            <p className="inline-flex items-center gap-1.5 font-medium">
              <TypeIcon className="h-4 w-4 text-muted-foreground" /> {typeMeta.label}
            </p>
          </div>
          {order.type === 'dine_in' && (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Table</p>
              <p className="inline-flex items-center gap-1.5 font-medium">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                {table ? [table.label, table.zone].filter(Boolean).join(', ') : '—'}
              </p>
            </div>
          )}
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Guest</p>
            <p className="font-medium">{order.guest_name || '—'}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="font-display text-xl font-semibold tabular-nums">
              {formatCents(order.subtotal_cents, order.currency)}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Placed</p>
            <p className="inline-flex items-center gap-1 text-sm">
              <Clock className="h-3.5 w-3.5 text-muted-foreground" />
              {formatTime(order.placed_at)}
            </p>
          </div>
          {order.notes && (
            <div className="space-y-1 sm:col-span-2 lg:col-span-3">
              <p className="text-xs text-muted-foreground">Notes</p>
              <p className="inline-flex items-start gap-1.5 text-sm text-muted-foreground">
                <NotebookPen className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {order.notes}
              </p>
            </div>
          )}
          {order.status === 'cancelled' && order.cancel_reason && (
            <div className="space-y-1 sm:col-span-2 lg:col-span-4">
              <p className="text-xs text-muted-foreground">Cancel reason</p>
              <p className="text-sm text-destructive">{order.cancel_reason}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Station tickets */}
      <div className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <ChefHat className="h-5 w-5 text-muted-foreground" /> Station tickets
        </h2>
        {tickets.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              No station tickets on this order.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {tickets.map((ticket) => {
              const meta = TICKET_STATUS_META[ticket.status]
              const TicketIcon = meta.icon
              const next = nextTicketStatus(ticket.status)
              const nextAction = next ? NEXT_ACTION[next] : null
              return (
                <Card key={ticket.id}>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
                    <CardTitle className="text-base">
                      {stationName(ticket.station_id)}
                    </CardTitle>
                    <Badge className={cn('gap-1 hover:opacity-90', meta.badge)}>
                      <TicketIcon className="h-3 w-3" /> {meta.label}
                    </Badge>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <ul className="space-y-1 text-sm">
                      {(ticket.items ?? []).map((item) => (
                        <li key={item.id} className="flex items-start justify-between gap-2">
                          <ItemDetails item={item} />
                          <span className="tabular-nums text-muted-foreground">
                            {formatCents(item.line_total_cents, order.currency)}
                          </span>
                        </li>
                      ))}
                      {(ticket.items ?? []).length === 0 && (
                        <li className="text-muted-foreground">No line items.</li>
                      )}
                    </ul>

                    {(canUpdate || canCancel) &&
                      ticket.status !== 'cancelled' &&
                      ticket.status !== 'served' && (
                        <>
                          <Separator />
                          <div className="flex flex-wrap items-center gap-2">
                            {canUpdate && (
                              <Select
                                value={ticket.serve_timing}
                                onValueChange={(v) => changeTiming(ticket, v as ServeTiming)}
                                disabled={setServeTiming.isPending}
                              >
                                <SelectTrigger className="h-9 w-[180px]">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="immediate">Serve immediately</SelectItem>
                                  <SelectItem value="with_order">Serve with order</SelectItem>
                                </SelectContent>
                              </Select>
                            )}
                            <div className="ml-auto flex gap-2">
                              {canCancel && canCancelTicket(ticket.status) && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="text-destructive hover:text-destructive"
                                  onClick={() => cancelTicket(ticket)}
                                  disabled={setTicketStatus.isPending}
                                >
                                  <Ban className="h-4 w-4" /> Cancel
                                </Button>
                              )}
                              {canUpdate && next && nextAction && (
                                <Button
                                  size="sm"
                                  onClick={() => advanceTicket(ticket, next)}
                                  disabled={setTicketStatus.isPending}
                                >
                                  <nextAction.icon className="h-4 w-4" /> {nextAction.label}
                                </Button>
                              )}
                            </div>
                          </div>
                        </>
                      )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {/* Order lines */}
      {items.length > 0 && (
        <div className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Utensils className="h-5 w-5 text-muted-foreground" /> Order items
          </h2>
          <Card>
            <CardContent className="divide-y p-0">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-2 p-4 text-sm"
                >
                  <ItemDetails item={item} />
                  <span className="tabular-nums">
                    {formatCents(item.line_total_cents, order.currency)}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
