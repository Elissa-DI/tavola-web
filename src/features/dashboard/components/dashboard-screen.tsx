import { useMemo } from 'react'
import { Link, type LinkProps } from '@tanstack/react-router'
import {
  Bell,
  BellRing,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  Clock,
  Grid2x2,
  type LucideIcon,
  Plus,
  Receipt,
  TriangleAlert,
  Users,
  UtensilsCrossed,
} from 'lucide-react'

import { PageHeader } from '@/components/page-header'
import { StatCard, type StatCardProps } from '@/components/stats'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCents } from '@/features/invoices/format'
import { InvoiceStatusBadge } from '@/features/invoices/components/invoice-status-badge'
import { useInvoices } from '@/features/invoices/hooks/use-invoices'
import { useUnreadCount } from '@/features/notifications'
import { useCalls, useOrders } from '@/features/orders'
import { orderCode, placeOf } from '@/features/orders/lib/format'
import { ORDER_STATUS_META, ORDER_TYPE_META } from '@/features/orders/lib/status'
import { hasPermission } from '@/lib/access-control'
import { cn } from '@/lib/utils'
import { useCurrentUser, useCurrentVenue, usePermissions } from '@/store/store.hooks'
import { dailyTotals } from '../lib/daily'
import { RevenueCard } from './revenue-card'

type Kpi = Omit<StatCardProps, 'loading'> & {
  to: LinkProps['to']
  loading: boolean
  error: boolean
}

/** "+12% vs yesterday"; nothing when yesterday was zero, since a % is undefined. */
function versusYesterday(today: number, yesterday: number): StatCardProps['trend'] {
  if (yesterday === 0) return undefined
  const change = Math.round(((today - yesterday) / yesterday) * 100)
  return {
    value: `${change > 0 ? '+' : ''}${change}% vs yesterday`,
    direction: change > 0 ? 'up' : change < 0 ? 'down' : 'neutral',
  }
}

export function DashboardScreen() {
  const user = useCurrentUser()
  const venue = useCurrentVenue()
  const perms = usePermissions()
  const can = (slug: string) => hasPermission(perms, slug)

  const canOrders = can('orders.view')
  const canInvoices = can('invoices.view')
  // Takings are analytics, which the default roles keep to owners and managers.
  const canRevenue = canInvoices && can('reports.view')

  const ordersQuery = useOrders({}, canOrders)
  const callsQuery = useCalls(false, canOrders)
  const invoicesQuery = useInvoices({}, canInvoices)
  const unread = useUnreadCount()

  const orders = useMemo(() => ordersQuery.data ?? [], [ordersQuery.data])
  const invoices = useMemo(() => invoicesQuery.data ?? [], [invoicesQuery.data])
  const currency = invoices[0]?.currency || orders[0]?.currency || 'USD'

  const [yesterday, today] = useMemo(() => dailyTotals(invoices, 2), [invoices])
  const unpaid = useMemo(() => invoices.filter((i) => i.status === 'open'), [invoices])
  const openOrders = orders.filter((o) => o.status !== 'completed' && o.status !== 'cancelled')
  const calls = callsQuery.data ?? []

  const recentOrders = useMemo(
    () => [...orders].sort((a, b) => b.placed_at.localeCompare(a.placed_at)).slice(0, 5),
    [orders],
  )
  const recentInvoices = useMemo(
    () => [...invoices].sort((a, b) => b.issued_at.localeCompare(a.issued_at)).slice(0, 5),
    [invoices],
  )

  const kpis: Kpi[] = []
  if (canRevenue) {
    kpis.push({
      label: 'Revenue today',
      value: formatCents(today.cents, currency),
      icon: CircleDollarSign,
      accent: 'emerald',
      trend: versusYesterday(today.cents, yesterday.cents),
      to: '/invoices',
      loading: invoicesQuery.isLoading,
      error: invoicesQuery.isError,
    })
  }
  if (canOrders) {
    kpis.push(
      {
        label: 'Open orders',
        value: openOrders.length,
        icon: ClipboardList,
        accent: 'primary',
        hint: `${orders.filter((o) => o.status === 'ready').length} ready to serve`,
        to: '/orders',
        loading: ordersQuery.isLoading,
        error: ordersQuery.isError,
      },
      {
        label: 'Tables calling',
        value: calls.length,
        icon: BellRing,
        accent: 'rose',
        hint: calls.length > 0 ? 'Waiting for a waiter' : 'Nobody is waiting',
        to: '/calls',
        loading: callsQuery.isLoading,
        error: callsQuery.isError,
      },
    )
  }
  if (canInvoices) {
    kpis.push({
      label: 'Unpaid invoices',
      value: unpaid.length,
      icon: Receipt,
      accent: 'amber',
      hint: `${formatCents(
        unpaid.reduce((sum, i) => sum + Math.max(i.total_cents - i.amount_paid_cents, 0), 0),
        currency,
      )} outstanding`,
      to: '/invoices',
      loading: invoicesQuery.isLoading,
      error: invoicesQuery.isError,
    })
  }
  if (kpis.length < 4) {
    kpis.push({
      label: 'Unread alerts',
      value: unread,
      icon: Bell,
      accent: 'sky',
      to: '/notifications',
      loading: false,
      error: false,
    })
  }

  const actions = [
    { to: '/orders/new', label: 'Take an order', icon: Plus, show: can('orders.create') },
    { to: '/calls', label: 'Answer waiter calls', icon: BellRing, show: canOrders },
    { to: '/menu', label: 'Update the menu', icon: UtensilsCrossed, show: can('menu.manage') },
    { to: '/tables', label: 'Tables and QR codes', icon: Grid2x2, show: can('tables.view') },
    { to: '/staff', label: 'Manage staff', icon: Users, show: can('users.manage') },
  ] as const
  const shownActions = actions.filter((a) => a.show)

  return (
    <div className="space-y-6">
      <PageHeader
        title={user?.first_name ? `Welcome back, ${user.first_name}` : 'Welcome back'}
        description={venue?.name}
        actions={
          can('orders.create') ? (
            <Button asChild>
              <Link to="/orders/new">
                <Plus className="h-4 w-4" /> New order
              </Link>
            </Button>
          ) : undefined
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {kpis.map(({ to, error, ...kpi }) =>
          error ? (
            <StatCard
              key={kpi.label}
              label={kpi.label}
              value="n/a"
              icon={TriangleAlert}
              accent="rose"
              hint="Couldn’t load"
            />
          ) : (
            <Link
              key={kpi.label}
              to={to}
              className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <StatCard {...kpi} className="h-full transition-colors hover:border-primary/40" />
            </Link>
          ),
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {canRevenue && (
          <RevenueCard
            invoices={invoices}
            currency={currency}
            loading={invoicesQuery.isLoading}
            error={invoicesQuery.isError}
            onRetry={() => void invoicesQuery.refetch()}
          />
        )}
        {shownActions.length > 0 && (
          <Card className={cn(!canRevenue && 'lg:col-span-3')}>
            <CardHeader>
              <CardTitle className="text-base">Quick actions</CardTitle>
            </CardHeader>
            <CardContent className={cn('grid gap-1', !canRevenue && 'sm:grid-cols-2')}>
              {shownActions.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className="group -mx-2 flex items-center gap-3 rounded-lg px-2 py-2 text-sm font-medium hover:bg-muted/60"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </span>
                  {label}
                  <ChevronRight className="ml-auto h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </Link>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {canOrders && (
          <RecentCard
            title="Recent orders"
            to="/orders"
            query={ordersQuery}
            empty={{ icon: ClipboardList, text: 'No orders yet.' }}
            count={recentOrders.length}
          >
            {recentOrders.map((o) => {
              const status = ORDER_STATUS_META[o.status]
              const type = ORDER_TYPE_META[o.type]
              return (
                <Link
                  key={o.id}
                  to="/orders/$orderId"
                  params={{ orderId: o.id }}
                  className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 text-sm hover:bg-muted/60"
                >
                  <type.icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">
                      {placeOf(o)}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {type.label}, {orderCode(o.id)}
                    </span>
                  </span>
                  <Badge className={cn('gap-1 hover:opacity-90', status.badge)}>
                    <status.icon className="h-3 w-3" /> {status.label}
                  </Badge>
                  <span className="w-20 text-right tabular-nums">
                    {formatCents(o.subtotal_cents, o.currency)}
                  </span>
                </Link>
              )
            })}
          </RecentCard>
        )}

        {canInvoices && (
          <RecentCard
            title="Recent invoices"
            to="/invoices"
            query={invoicesQuery}
            empty={{ icon: Receipt, text: 'No invoices yet.' }}
            count={recentInvoices.length}
          >
            {recentInvoices.map((inv) => (
              <Link
                key={inv.id}
                to="/invoices/$invoiceId"
                params={{ invoiceId: inv.id }}
                className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 text-sm hover:bg-muted/60"
              >
                <Receipt className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{inv.number}</span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {new Date(inv.issued_at).toLocaleDateString(undefined, {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </span>
                </span>
                <InvoiceStatusBadge status={inv.status} />
                <span className="w-20 text-right tabular-nums">
                  {formatCents(inv.total_cents, inv.currency)}
                </span>
              </Link>
            ))}
          </RecentCard>
        )}
      </div>
    </div>
  )
}

function RecentCard({
  title,
  to,
  query,
  empty,
  count,
  children,
}: {
  title: string
  to: '/orders' | '/invoices'
  query: { isLoading: boolean; isError: boolean; refetch: () => unknown }
  empty: { icon: LucideIcon; text: string }
  count: number
  children: React.ReactNode
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base">{title}</CardTitle>
        <Link to={to} className="text-sm text-primary hover:underline">
          View all
        </Link>
      </CardHeader>
      <CardContent>
        {query.isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : query.isError ? (
          <div className="flex flex-col items-center gap-3 py-8 text-sm text-muted-foreground">
            Couldn’t load this section.
            <Button variant="outline" size="sm" onClick={() => query.refetch()}>
              Try again
            </Button>
          </div>
        ) : count === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-sm text-muted-foreground">
            <empty.icon className="h-6 w-6" />
            {empty.text}
          </div>
        ) : (
          children
        )}
      </CardContent>
    </Card>
  )
}
