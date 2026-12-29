import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { BookOpen, Plus, RefreshCw, SearchX, WifiOff } from 'lucide-react'

import { Seo } from '@/components/seo'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCents } from '@/features/menu/lib/money'
import { tableTitle } from '@/features/orders/lib/format'
import { statusOf } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import { useTrackedOrder } from '../hooks/use-guest'
import type { TrackedOrder, TrackedPart } from '../interfaces'
import { GUTTER, SAFE_BOTTOM } from '../lib/layout'
import { readMyOrders } from '../lib/my-orders'
import { headline, isFinished, TRACK_META, TRACK_STEPS } from '../lib/tracking'

const ACTION = 'h-12 rounded-full px-6 text-base'

function Page({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-background">
      <Seo title="Your order" noindex />
      <div className={cn('mx-auto w-full max-w-xl pt-6', GUTTER, SAFE_BOTTOM)}>{children}</div>
    </main>
  )
}

function Part({ part, currency }: { part: TrackedPart; currency: string }) {
  const meta = TRACK_META[part.status]
  const reached = TRACK_STEPS.indexOf(part.status)
  const cancelled = part.status === 'cancelled'
  return (
    <section className="rounded-2xl border bg-card p-5" aria-label={part.name}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-medium">{part.name}</h2>
        <p
          className={cn(
            'flex items-center gap-1.5 font-medium',
            cancelled ? 'text-muted-foreground' : 'text-primary',
          )}
        >
          <meta.icon className="size-5" aria-hidden="true" /> {meta.label}
        </p>
      </div>
      {!cancelled && (
        <div className="mt-4 flex gap-1.5" aria-hidden="true">
          {TRACK_STEPS.map((step, i) => (
            <span
              key={step}
              className={cn(
                'h-2 flex-1 rounded-full transition-colors duration-700',
                i <= reached ? 'bg-primary' : 'bg-muted',
                i === reached && step !== 'served' && 'motion-safe:animate-pulse',
              )}
            />
          ))}
        </div>
      )}
      <ul className={cn('mt-4 space-y-3', cancelled && 'text-muted-foreground line-through')}>
        {part.items.map((item, i) => {
          const extras = [item.variant_name, ...item.modifiers].filter(Boolean).join(', ')
          return (
            <li key={i} className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="break-words">
                  <span className="font-medium tabular-nums">{item.quantity} x</span> {item.name}
                </p>
                {extras && <p className="break-words text-sm text-muted-foreground">{extras}</p>}
                {item.notes && (
                  <p className="break-words text-sm italic text-muted-foreground">{item.notes}</p>
                )}
              </div>
              <span className="shrink-0 tabular-nums">{formatCents(item.line_total_cents, currency)}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function Tracking({ slug, order, stale }: { slug: string; order: TrackedOrder; stale: boolean }) {
  const now = headline(order)
  const Icon = TRACK_META[now.status].icon
  const cancelled = now.status === 'cancelled'
  // Only the phone that ordered knows the table's code.
  const table = readMyOrders(slug).find((o) => o.token === order.token)?.table

  return (
    <>
      <header className="py-6 text-center">
        <p className="font-display text-lg text-muted-foreground">{order.venue_name}</p>
        <span
          key={now.status}
          className={cn(
            'mx-auto mt-6 flex size-24 items-center justify-center rounded-full motion-safe:animate-in motion-safe:zoom-in-75 motion-safe:duration-500',
            cancelled ? 'bg-muted text-muted-foreground' : 'bg-primary text-primary-foreground',
          )}
        >
          <Icon className="size-10" aria-hidden="true" />
        </span>
        <div role="status">
          <h1 className="mt-5 text-balance text-4xl font-medium">{now.title}</h1>
          <p className="mt-2 text-lg text-muted-foreground">{now.text}</p>
        </div>
        <p className="mt-4 inline-flex flex-wrap items-center justify-center gap-x-3 rounded-full bg-champagne px-4 py-2 text-sm font-medium text-champagne-foreground">
          <span>Order {order.code}</span>
          {order.table_label && <span>{tableTitle(order.table_label)}</span>}
          {order.guest_name && <span>{order.guest_name}</span>}
        </p>
      </header>

      <div className="space-y-4">
        {order.parts.map((part, i) => (
          <Part key={i} part={part} currency={order.currency} />
        ))}
      </div>

      <div className="mt-6 flex items-baseline justify-between px-1">
        <span className="text-muted-foreground">Total</span>
        <span className="font-display text-2xl font-medium tabular-nums">
          {formatCents(order.subtotal_cents, order.currency)}
        </span>
      </div>
      <p className="mt-2 px-1 text-sm text-muted-foreground">
        {stale
          ? 'We lost the connection. This page catches up by itself.'
          : isFinished(order)
            ? 'You pay with a member of staff, as usual.'
            : 'This page updates by itself. Keep it open or come back any time.'}
      </p>

      <div className="mt-8">
        <Button asChild className={cn(ACTION, 'w-full')} variant={cancelled ? 'default' : 'outline'}>
          {table ? (
            <Link to="/v/$slug/t/$code" params={{ slug, code: table }}>
              <Plus aria-hidden="true" /> Order something else
            </Link>
          ) : (
            <Link to="/v/$slug" params={{ slug }}>
              <BookOpen aria-hidden="true" /> See the menu
            </Link>
          )}
        </Button>
      </div>
    </>
  )
}

/** Where a guest follows an order. Whoever holds the link can read it. */
export function OrderTrackingPage({ slug, token }: { slug: string; token: string }) {
  const query = useTrackedOrder(slug, token)

  if (query.data) {
    return (
      <Page>
        <Tracking slug={slug} order={query.data} stale={query.isError} />
      </Page>
    )
  }

  if (query.isPending) {
    return (
      <Page>
        <p role="status" className="sr-only">
          Loading your order
        </p>
        <div aria-hidden="true" className="flex flex-col items-center gap-4 py-6">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="size-24 rounded-full" />
          <Skeleton className="h-10 w-64 max-w-full" />
          <Skeleton className="h-48 w-full rounded-2xl" />
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
      </Page>
    )
  }

  const unknown = statusOf(query.error) === 404
  const Icon = unknown ? SearchX : WifiOff
  return (
    <Page>
      <div role="alert" className="py-20 text-center">
        <Icon className="mx-auto size-8 text-primary" aria-hidden="true" />
        <h1 className="mt-4 text-balance text-3xl font-medium">
          {unknown ? 'We can’t find this order' : 'Your order didn’t load'}
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-balance leading-relaxed text-muted-foreground">
          {unknown
            ? 'The link may be incomplete. A member of staff can tell you how your order is doing.'
            : 'Your order is safe. Check your phone’s connection and try again.'}
        </p>
        <div className="mt-6">
          {unknown ? (
            <Button asChild className={ACTION}>
              <Link to="/v/$slug" params={{ slug }}>
                <BookOpen aria-hidden="true" /> See the menu
              </Link>
            </Button>
          ) : (
            <Button className={ACTION} onClick={() => void query.refetch()}>
              <RefreshCw aria-hidden="true" /> Try again
            </Button>
          )}
        </div>
      </div>
    </Page>
  )
}
