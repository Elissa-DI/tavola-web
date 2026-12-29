import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  BellRing,
  Check,
  ChefHat,
  ChevronRight,
  CircleCheck,
  HandPlatter,
  type LucideIcon,
  Moon,
  Zap,
} from 'lucide-react'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getApiErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import { useCurrentUser } from '@/store/store.hooks'
import { useNow } from '../../hooks/use-now'
import {
  useCalls,
  useMyTickets,
  useResolveCall,
  useTickets,
  useWaiterAvailability,
} from '../../hooks/use-orders'
import { useTicketActions } from '../../hooks/use-ticket-actions'
import type { Ticket, WaiterCall } from '../../interfaces'
import { placeOf, tableTitle } from '../../lib/format'
import { isHeld, prepLimit, TICKET_STATUS_META } from '../../lib/status'
import { Elapsed } from '../elapsed'
import { ItemDetails } from '../item-details'

function byOrder(tickets: Ticket[]): Ticket[][] {
  const groups = new Map<string, Ticket[]>()
  for (const t of tickets) groups.set(t.order_id, [...(groups.get(t.order_id) ?? []), t])
  return [...groups.values()]
}

const placeOfTicket = (t: Ticket) => placeOf({ ...t, type: t.order_type })

interface SectionProps {
  title: string
  count: number
  urgent?: boolean
  empty: string
  emptyIcon: LucideIcon
  query: { isLoading: boolean; isError: boolean; error: unknown; refetch: () => unknown }
  action?: React.ReactNode
  children: React.ReactNode
}

function Section({ title, count, urgent, empty, emptyIcon: Icon, query, action, children }: SectionProps) {
  return (
    <section className="space-y-3" aria-label={title}>
      <div className="flex min-h-9 items-center gap-2">
        <h2 className="text-lg font-semibold">{title}</h2>
        {count > 0 && (
          <span
            key={count}
            className={cn(
              'flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-sm font-semibold tabular-nums motion-safe:animate-in motion-safe:zoom-in-50',
              urgent ? 'bg-primary text-primary-foreground' : 'bg-muted',
            )}
          >
            {count}
          </span>
        )}
        <div className="ml-auto">{action}</div>
      </div>
      {query.isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-36 rounded-xl" />
          <Skeleton className="hidden h-36 rounded-xl sm:block" />
        </div>
      ) : query.isError ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4 text-sm text-muted-foreground">
          {getApiErrorMessage(query.error, 'Could not load this')}
          <Button size="sm" variant="outline" onClick={() => query.refetch()}>
            Try again
          </Button>
        </div>
      ) : count === 0 ? (
        <p className="flex items-center gap-3 rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
          <Icon className="size-5 shrink-0" /> {empty}
        </p>
      ) : (
        <div className="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
      )}
    </section>
  )
}

const CARD =
  'rounded-xl border bg-card p-4 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-300'

/** What this person has to carry right now, one card per order. */
export function DeliverSection() {
  const query = useMyTickets()
  const actions = useTicketActions()
  const now = useNow()
  const deliveries = useMemo(() => byOrder(query.data ?? []), [query.data])

  return (
    <Section
      title="To deliver now"
      count={deliveries.length}
      urgent
      empty="Nothing to carry. You will get a notification when something is ready."
      emptyIcon={HandPlatter}
      query={query}
    >
      {deliveries.map((tickets) => {
        const stations = [...new Set(tickets.map((t) => t.station_name).filter(Boolean))]
        const since = tickets.map((t) => t.assigned_at ?? t.queued_at).sort()[0]
        return (
          <article key={tickets[0].order_id} className={cn(CARD, 'space-y-3 border-primary bg-primary/5')}>
            <div className="flex items-start justify-between gap-3">
              <Link
                to="/orders/$orderId"
                params={{ orderId: tickets[0].order_id }}
                className="min-w-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <h3 className="break-words text-2xl font-semibold leading-tight">
                  {placeOfTicket(tickets[0])}
                </h3>
                {stations.length > 0 && (
                  <p className="mt-0.5 font-medium text-primary">Collect from {stations.join(' and ')}</p>
                )}
              </Link>
              <Elapsed since={since} now={now} limit={5} className="bg-card" />
            </div>
            <ul className="space-y-1">
              {tickets.flatMap((t) => t.items ?? []).map((item) => (
                <li key={item.id}>
                  <ItemDetails item={item} />
                </li>
              ))}
            </ul>
            <Button
              variant="outline"
              className="h-11 w-full rounded-full"
              disabled={actions.pending}
              onClick={() => void actions.serveAll(tickets)}
            >
              <Check /> Served
            </Button>
          </article>
        )
      })}
    </Section>
  )
}

export function CallsSection() {
  const me = useCurrentUser()
  const query = useCalls()
  const resolve = useResolveCall()
  const now = useNow()
  // Mine first, then the ones nobody has; colleagues handle their own.
  const calls = (query.data ?? [])
    .filter((c) => !c.waiter_id || c.waiter_id === me?.id)
    .sort((a, b) => Number(!a.waiter_id) - Number(!b.waiter_id))

  const done = (call: WaiterCall) =>
    resolve.mutate(call.id, {
      onSuccess: () => toast.success(`${tableTitle(call.table_label)} is taken care of`),
      onError: (err) => toast.error(getApiErrorMessage(err, 'Could not close the call')),
    })

  return (
    <Section
      title="Calls"
      count={calls.length}
      urgent
      empty="No table is calling."
      emptyIcon={BellRing}
      query={query}
    >
      {calls.map((call) => (
        <article key={call.id} className={cn(CARD, 'space-y-3 border-rose-500/50')}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="break-words text-xl font-semibold">{tableTitle(call.table_label)}</h3>
              <p className="break-words text-muted-foreground">{call.note || 'Asking for a waiter'}</p>
            </div>
            <Elapsed since={call.created_at} now={now} limit={3} />
          </div>
          <Button
            variant="outline"
            className="h-11 w-full rounded-full"
            disabled={resolve.isPending}
            onClick={() => done(call)}
          >
            <CircleCheck /> Done
          </Button>
        </article>
      ))}
    </Section>
  )
}

/** Orders still being prepared: mine by default, everyone's on request. */
function KitchenSection() {
  const me = useCurrentUser()
  const query = useTickets({ status: 'queued,preparing,ready' })
  const actions = useTicketActions()
  const now = useNow()
  const [everyone, setEveryone] = useState(false)

  const all = useMemo(
    // Orders that only wait for whoever carries them are under "To deliver".
    () => byOrder(query.data ?? []).filter((ts) => ts.some((t) => !t.assigned_waiter_id)),
    [query.data],
  )
  const mine = all.filter((ts) => ts[0].created_by === me?.id)
  const shown = everyone ? all : mine

  return (
    <Section
      title="In the kitchen"
      count={shown.length}
      empty={
        !everyone && all.length > 0
          ? 'None of your orders are being prepared.'
          : 'No orders are being prepared.'
      }
      emptyIcon={ChefHat}
      query={query}
      action={
        <Button size="sm" variant="ghost" aria-pressed={everyone} onClick={() => setEveryone((v) => !v)}>
          {everyone ? 'Show mine' : `Show everyone's (${all.length})`}
        </Button>
      }
    >
      {shown.map((tickets) => (
        <article key={tickets[0].order_id} className={cn(CARD, 'space-y-3')}>
          <Link
            to="/orders/$orderId"
            params={{ orderId: tickets[0].order_id }}
            className="flex items-center justify-between gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <h3 className="min-w-0 break-words text-lg font-semibold">{placeOfTicket(tickets[0])}</h3>
            <span className="flex items-center gap-1">
              <Elapsed
                since={tickets[0].placed_at}
                now={now}
                limit={Math.max(...tickets.map(prepLimit))}
              />
              <ChevronRight className="size-4 text-muted-foreground" />
            </span>
          </Link>
          <ul className="space-y-2">
            {tickets.map((t) => {
              const meta = TICKET_STATUS_META[t.status]
              return (
                <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="min-w-0 truncate font-medium">{t.station_name || 'Finding a station'}</span>
                  <Badge className={cn('gap-1 hover:opacity-90', meta.badge)}>
                    <meta.icon className="size-3" /> {meta.label}
                  </Badge>
                  {isHeld(t) && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-9 w-full rounded-full"
                      disabled={actions.pending}
                      onClick={() => void actions.changeTiming(t, 'immediate')}
                    >
                      <Zap /> Bring these now
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
        </article>
      ))}
    </Section>
  )
}

/** A waiter's shift at a glance. Nothing here has to be accepted first. */
export function FloorPanel() {
  const onShift = useWaiterAvailability(true)
  return (
    <div className="space-y-8">
      {onShift.data === false && (
        <p role="status" className="flex items-start gap-3 rounded-xl bg-champagne px-4 py-3 text-champagne-foreground">
          <Moon className="mt-0.5 size-5 shrink-0" />
          You are off shift, so deliveries and calls go to your colleagues. Turn on “On shift” when you start.
        </p>
      )}
      <DeliverSection />
      <CallsSection />
      <KitchenSection />
    </div>
  )
}
