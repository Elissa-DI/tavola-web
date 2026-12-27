import { useMemo } from 'react'
import { Link } from '@tanstack/react-router'
import {
  BellRing,
  Check,
  ExternalLink,
  HandPlatter,
  MapPin,
  PackageCheck,
  Send,
} from 'lucide-react'
import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useStations } from '@/features/stations'
import { getApiErrorMessage } from '@/lib/api-error'
import {
  useAcknowledgeCall,
  useMyCalls,
  useMyTickets,
  useResolveCall,
  useSetTicketStatus,
} from '../hooks/use-orders'
import type { WaiterCall } from '../interfaces'
import { formatTime, orderCode } from '../lib/format'
import { ItemDetails } from './item-details'

function SectionHeading({
  icon: Icon,
  title,
  count,
}: {
  icon: typeof PackageCheck
  title: string
  count: number
}) {
  return (
    <h3 className="flex items-center gap-2 text-sm font-semibold">
      <Icon className="h-4 w-4 text-muted-foreground" />
      {title}
      <span className="rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums text-muted-foreground">
        {count}
      </span>
    </h3>
  )
}

/** A waiter's personal dispatch queue: ready tickets to deliver + their calls. */
export function MyQueuePanel() {
  const confirm = useConfirm()
  const ticketsQuery = useMyTickets()
  const callsQuery = useMyCalls()
  const setTicketStatus = useSetTicketStatus()
  const acknowledge = useAcknowledgeCall()
  const resolve = useResolveCall()
  const stationsQuery = useStations()

  const tickets = ticketsQuery.data ?? []
  const calls = callsQuery.data ?? []

  const stationName = useMemo(() => {
    const map = new Map((stationsQuery.data ?? []).map((s) => [s.id, s.name]))
    return (id?: string | null) => (id ? (map.get(id) ?? 'Station') : 'Unassigned')
  }, [stationsQuery.data])

  const markServed = async (ticketId: string) => {
    try {
      await setTicketStatus.mutateAsync({ id: ticketId, status: 'served' })
      toast.success('Marked served')
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not mark served'))
    }
  }

  const onAcknowledge = async (call: WaiterCall) => {
    try {
      await acknowledge.mutateAsync(call.id)
      toast.success('Call acknowledged')
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not acknowledge the call'))
    }
  }

  const onResolve = async (call: WaiterCall) => {
    const ok = await confirm({
      title: `Resolve call from ${call.table_label || 'this table'}?`,
      description: 'Mark this waiter call as handled.',
      confirmLabel: 'Resolve',
    })
    if (!ok) return
    try {
      await resolve.mutateAsync(call.id)
      toast.success('Call resolved')
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not resolve the call'))
    }
  }

  return (
    <div className="space-y-6">
      {/* Tickets to deliver */}
      <div className="space-y-3">
        <SectionHeading icon={PackageCheck} title="Ready to deliver" count={tickets.length} />
        {ticketsQuery.isLoading ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
        ) : ticketsQuery.isError ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-destructive">
              {getApiErrorMessage(ticketsQuery.error, 'Could not load your tickets')}
            </CardContent>
          </Card>
        ) : tickets.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-2 py-10 text-center text-sm text-muted-foreground">
              <PackageCheck className="h-6 w-6" />
              Nothing waiting for delivery.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tickets.map((ticket) => (
              <Card key={ticket.id}>
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{stationName(ticket.station_id)}</span>
                    <Badge className="gap-1 bg-emerald-500/15 text-emerald-700 hover:opacity-90 dark:text-emerald-400">
                      <PackageCheck className="h-3 w-3" /> Ready
                    </Badge>
                  </div>
                  <ul className="space-y-0.5 text-sm">
                    {(ticket.items ?? []).map((item) => (
                      <li key={item.id}>
                        <ItemDetails item={item} />
                      </li>
                    ))}
                    {(ticket.items ?? []).length === 0 && (
                      <li className="text-muted-foreground">No line items.</li>
                    )}
                  </ul>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link to="/orders/$orderId" params={{ orderId: ticket.order_id }}>
                        <ExternalLink className="h-4 w-4" /> {orderCode(ticket.order_id)}
                      </Link>
                    </Button>
                    <Button
                      size="sm"
                      className="ml-auto"
                      onClick={() => markServed(ticket.id)}
                      disabled={setTicketStatus.isPending}
                    >
                      <Send className="h-4 w-4" /> Mark served
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* My assigned calls */}
      <div className="space-y-3">
        <SectionHeading icon={BellRing} title="My waiter calls" count={calls.length} />
        {callsQuery.isLoading ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
        ) : callsQuery.isError ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-destructive">
              {getApiErrorMessage(callsQuery.error, 'Could not load your calls')}
            </CardContent>
          </Card>
        ) : calls.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-2 py-10 text-center text-sm text-muted-foreground">
              <HandPlatter className="h-6 w-6" />
              No calls assigned to you.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {calls.map((call) => (
              <Card key={call.id}>
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-center gap-2 font-medium">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400">
                      <BellRing className="h-4 w-4" />
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                      {call.table_label || 'Unknown table'}
                    </span>
                  </div>
                  {call.note && <p className="text-sm text-muted-foreground">{call.note}</p>}
                  <p className="text-xs text-muted-foreground">{formatTime(call.created_at)}</p>
                  <div className="flex gap-2">
                    {call.status === 'pending' && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={() => onAcknowledge(call)}
                        disabled={acknowledge.isPending}
                      >
                        <Check className="h-4 w-4" /> Acknowledge
                      </Button>
                    )}
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => onResolve(call)}
                      disabled={resolve.isPending}
                    >
                      <HandPlatter className="h-4 w-4" /> Resolve
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
