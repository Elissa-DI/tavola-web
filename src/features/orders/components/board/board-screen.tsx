import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ChefHat, Inbox, type LucideIcon, PackageCheck, RefreshCw, UserRoundX } from 'lucide-react'

import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getApiErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import { useNow } from '../../hooks/use-now'
import { useBoard } from '../../hooks/use-orders'
import { useTicketActions } from '../../hooks/use-ticket-actions'
import type { TicketStatus } from '../../interfaces'
import { BoardCard } from './board-card'

const COLUMNS: { status: TicketStatus; title: string; icon: LucideIcon; empty: string }[] = [
  { status: 'queued', title: 'New', icon: Inbox, empty: 'New orders appear here by themselves.' },
  { status: 'preparing', title: 'Preparing', icon: ChefHat, empty: 'Nothing in the works.' },
  { status: 'ready', title: 'Ready', icon: PackageCheck, empty: 'Nothing waiting to go out.' },
]

/** Where the kitchen and the bar work. Live, and one press per step. */
export function BoardScreen({
  orderId,
  onShown,
}: {
  /** Point at this order's ticket. */
  orderId?: string
  /** The ticket has been pointed at long enough. */
  onShown?: () => void
}) {
  const boardQuery = useBoard()
  const actions = useTicketActions()
  const now = useNow()
  const [column, setColumn] = useState<TicketStatus>('queued')
  const [stationId, setStationId] = useState<string>()

  const board = boardQuery.data
  const stations = useMemo(() => board?.stations ?? [], [board])
  const tickets = useMemo(
    () => (board?.tickets ?? []).filter((t) => !stationId || t.station_id === stationId),
    [board, stationId],
  )

  // Brings the ticket a notification is about into view, on any column.
  const wanted = orderId ? board?.tickets.find((t) => t.order_id === orderId) : undefined
  const wantedId = wanted?.id
  const wantedStatus = wanted?.status
  const shown = useRef(onShown)
  shown.current = onShown
  useEffect(() => {
    if (!wantedId || !wantedStatus) return
    setStationId(undefined)
    setColumn(wantedStatus)
    const scroll = window.setTimeout(
      () =>
        document
          .getElementById(`ticket-${wantedId}`)
          ?.scrollIntoView({ block: 'center', behavior: 'smooth' }),
      50,
    )
    const done = window.setTimeout(() => shown.current?.(), 5000)
    return () => {
      window.clearTimeout(scroll)
      window.clearTimeout(done)
    }
  }, [wantedId, wantedStatus])

  const title =
    !board || board.all ? 'Station board' : stations.map((s) => s.name).join(' and ') || 'Station board'

  if (boardQuery.isLoading) {
    return (
      <div className="space-y-5">
        <PageHeader title="Station board" description="Loading the tickets" />
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className={cn('space-y-3', i > 0 && 'hidden md:block')}>
              <Skeleton className="h-10 rounded-lg" />
              <Skeleton className="h-60 rounded-xl" />
              <Skeleton className="h-48 rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (!board) {
    return (
      <div className="space-y-5">
        <PageHeader title="Station board" />
        <div className="flex flex-col items-center gap-3 rounded-xl border bg-card px-4 py-16 text-center text-sm text-muted-foreground">
          {getApiErrorMessage(boardQuery.error, 'Could not load the board')}
          <Button variant="outline" onClick={() => void boardQuery.refetch()}>
            <RefreshCw /> Try again
          </Button>
        </div>
      </div>
    )
  }

  if (stations.length === 0) {
    return (
      <div className="space-y-5">
        <PageHeader title="Station board" />
        <div className="flex flex-col items-center gap-3 rounded-xl border bg-card px-6 py-16 text-center">
          <UserRoundX className="size-8 text-muted-foreground" />
          <h2 className="text-lg font-semibold">
            {board.all ? 'There are no stations yet' : 'You are not at a station yet'}
          </h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            {board.all
              ? 'Add a kitchen or a bar, and orders will be split between them.'
              : 'Ask a manager to add you to the kitchen or the bar. Orders show up here as soon as they do.'}
          </p>
          {board.all && (
            <Button asChild>
              <Link to="/stations">
                <ChefHat /> Set up stations
              </Link>
            </Button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader title={title} description="Press Start when you begin and Done when it can go out." />

      {stations.length > 1 && (
        <div role="group" aria-label="Station" className="no-scrollbar flex gap-2 overflow-x-auto">
          {[{ id: undefined, name: 'All stations' }, ...stations].map((s) => (
            <button
              key={s.id ?? 'all'}
              type="button"
              aria-pressed={s.id === stationId}
              onClick={() => setStationId(s.id)}
              className={cn(
                'h-11 shrink-0 rounded-full border px-5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                s.id === stationId
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'bg-card hover:border-primary/40',
              )}
            >
              {s.name}
            </button>
          ))}
        </div>
      )}

      {/* A phone shows one column at a time. */}
      <div role="group" aria-label="Column" className="sticky top-14 z-10 grid grid-cols-3 gap-1 rounded-xl border bg-muted p-1 md:hidden">
        {COLUMNS.map(({ status, title: name }) => (
          <button
            key={status}
            type="button"
            aria-pressed={column === status}
            onClick={() => setColumn(status)}
            className={cn(
              'h-12 rounded-lg text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              column === status ? 'bg-card shadow-sm' : 'text-muted-foreground',
            )}
          >
            {name}{' '}
            <span className="tabular-nums">{tickets.filter((t) => t.status === status).length}</span>
          </button>
        ))}
      </div>

      <div className="grid items-start gap-4 md:grid-cols-3">
        {COLUMNS.map(({ status, title: name, icon: Icon, empty }) => {
          const own = tickets.filter((t) => t.status === status)
          return (
            <section
              key={status}
              aria-label={name}
              className={cn('space-y-3', column !== status && 'hidden md:block')}
            >
              <h2 className="hidden items-center gap-2 rounded-lg bg-muted px-4 py-2.5 text-lg font-semibold md:flex">
                <Icon className="size-5" /> {name}
                <span className="ml-auto tabular-nums">{own.length}</span>
              </h2>
              {own.map((ticket) => (
                <BoardCard
                  key={ticket.id}
                  ticket={ticket}
                  now={now}
                  highlighted={ticket.order_id === orderId}
                  showStation={stations.length > 1 && !!ticket.station_id}
                  stations={board.all ? stations : []}
                  actions={actions}
                />
              ))}
              {own.length === 0 && (
                <p className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
                  <Icon className="size-6" /> {empty}
                </p>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}
