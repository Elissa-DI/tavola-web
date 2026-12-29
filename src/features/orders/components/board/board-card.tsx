import { ChefHat, CircleCheck, Hourglass, NotebookPen, Smartphone, User, UserRoundCheck, UserRoundSearch } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Station } from '@/features/stations/interfaces'
import { cn } from '@/lib/utils'
import type { useTicketActions } from '../../hooks/use-ticket-actions'
import type { Ticket } from '../../interfaces'
import { orderCode, placeOf } from '../../lib/format'
import { isHeld, prepLimit } from '../../lib/status'
import { Elapsed } from '../elapsed'

interface BoardCardProps {
  ticket: Ticket
  now: number
  /** A notification led here. */
  highlighted?: boolean
  /** Name the station: the board shows more than one. */
  showStation: boolean
  /** Offered to managers for a ticket no station could be found for. */
  stations: Station[]
  actions: ReturnType<typeof useTicketActions>
}

function DeliveryState({ ticket }: { ticket: Ticket }) {
  const [Icon, text] = ticket.assigned_waiter_id
    ? [UserRoundCheck, `${ticket.assigned_waiter_name} is collecting this`]
    : isHeld(ticket)
      ? [Hourglass, 'Waiting for the rest of the order']
      : [UserRoundSearch, 'Waiting for a waiter to come on shift']
  return (
    <p className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2.5 text-sm font-medium">
      <Icon className="size-4 shrink-0" /> {text}
    </p>
  )
}

/** One ticket, readable from a step away, with a single thing to press. */
export function BoardCard({ ticket, now, highlighted, showStation, stations, actions }: BoardCardProps) {
  const place = placeOf({ ...ticket, type: ticket.order_type })
  const by = ticket.order_source === 'guest' ? ticket.guest_name || 'the guest' : ticket.created_by_name
  const ByIcon = ticket.order_source === 'guest' ? Smartphone : User
  return (
    <article
      id={`ticket-${ticket.id}`}
      className={cn(
        'space-y-4 rounded-xl border bg-card p-4 shadow-sm motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-300',
        'scroll-mt-32 transition-shadow',
        ticket.status === 'preparing' && 'border-primary/50',
        highlighted && 'ring-2 ring-primary ring-offset-2 ring-offset-background',
      )}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="break-words text-xl font-semibold leading-tight">{place}</h3>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
            <span className="tabular-nums">{orderCode(ticket.order_id)}</span>
            {by && (
              <span className="inline-flex items-center gap-1">
                <ByIcon className="size-3.5" /> {by}
              </span>
            )}
            {showStation && <span className="font-medium text-foreground">{ticket.station_name}</span>}
          </p>
        </div>
        <Elapsed
          since={ticket.status === 'ready' ? (ticket.ready_at ?? ticket.queued_at) : ticket.queued_at}
          now={now}
          limit={ticket.status === 'ready' ? undefined : prepLimit(ticket)}
        />
      </header>

      <ul className="space-y-2.5">
        {(ticket.items ?? []).map((item) => (
          <li key={item.id} className="flex gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-lg font-bold tabular-nums text-primary">
              {item.quantity}
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="break-words text-lg font-semibold leading-snug">
                {item.name}
                {item.variant_name && <span className="font-normal"> ({item.variant_name})</span>}
              </p>
              {(item.modifiers ?? []).map((m) => (
                <p key={m.modifier_id} className="font-medium text-primary">
                  + {m.name}
                </p>
              ))}
              {item.notes && (
                <p className="mt-1 rounded-md bg-champagne px-2.5 py-1.5 font-medium text-champagne-foreground">
                  {item.notes}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>

      {ticket.order_notes && (
        <p className="flex items-start gap-2 rounded-md bg-champagne px-3 py-2 font-medium text-champagne-foreground">
          <NotebookPen className="mt-0.5 size-4 shrink-0" /> {ticket.order_notes}
        </p>
      )}
      {ticket.serve_timing === 'with_order' && ticket.status !== 'ready' && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Hourglass className="size-4" /> Goes out with the food, no rush
        </p>
      )}

      {!ticket.station_id && stations.length > 0 ? (
        <Select
          value=""
          disabled={actions.pending}
          onValueChange={(id) =>
            void actions.route(ticket, id, stations.find((s) => s.id === id)?.name ?? 'the station')
          }
        >
          <SelectTrigger className="h-12" aria-label="Station for this ticket">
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
      ) : ticket.status === 'ready' ? (
        <DeliveryState ticket={ticket} />
      ) : (
        <Button
          className="h-14 w-full rounded-xl text-lg [&_svg]:size-5"
          variant={ticket.status === 'queued' ? 'outline' : 'default'}
          disabled={actions.pending}
          onClick={() =>
            void actions.advance(ticket, ticket.status === 'queued' ? 'preparing' : 'ready')
          }
        >
          {ticket.status === 'queued' ? <ChefHat /> : <CircleCheck />}
          {ticket.status === 'queued' ? 'Start preparing' : 'Done'}
        </Button>
      )}
    </article>
  )
}
