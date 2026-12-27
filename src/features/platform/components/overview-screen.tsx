import type { UseQueryResult } from '@tanstack/react-query'
import { Link, type LinkProps } from '@tanstack/react-router'
import {
  ArrowRight,
  Ban,
  Building2,
  CircleCheck,
  CirclePause,
  type LucideIcon,
  Package,
  PackageX,
  Plus,
} from 'lucide-react'
import { useState } from 'react'

import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  EmptyState,
  ErrorState,
} from '@/features/platform/components/shared/screen-state'
import { StatusBadge } from '@/features/platform/components/shared/status-badge'
import { VenueFormDialog } from '@/features/platform/components/venues/venue-form-dialog'
import { usePackages } from '@/features/platform/hooks/use-platform-packages'
import { useSubscriptions } from '@/features/platform/hooks/use-platform-subscriptions'
import { usePlatformVenues } from '@/features/platform/hooks/use-platform-venues'
import { SUBSCRIPTION_STATES, type VenueStatus } from '@/features/platform/interfaces'
import { formatDate } from '@/features/platform/lib/format'
import {
  SUBSCRIPTION_STATE_META,
  VENUE_STATUS_META,
  VENUE_TYPE_META,
} from '@/features/platform/lib/meta'

export function OverviewScreen() {
  const venuesQuery = usePlatformVenues()
  const [creating, setCreating] = useState(false)
  const venues = venuesQuery.data

  const count = (wanted?: VenueStatus) =>
    venues ? venues.filter((v) => !wanted || v.status === wanted).length : '—'

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description="Where every venue on Tavola stands today."
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus /> New venue
          </Button>
        }
      />
      <StatGrid
        loading={venuesQuery.isLoading}
        stats={[
          { label: 'Total venues', value: count(), icon: Building2, accent: 'primary' },
          { label: 'Active', value: count('active'), icon: CircleCheck, accent: 'emerald' },
          { label: 'Suspended', value: count('suspended'), icon: CirclePause, accent: 'amber' },
          { label: 'Closed', value: count('closed'), icon: Ban, accent: 'rose' },
        ]}
      />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <SubscriptionsByState />
        <VenuesByPackage />
      </div>
      <RecentVenues />
      <VenueFormDialog open={creating} onOpenChange={setCreating} />
    </div>
  )
}

function SubscriptionsByState() {
  const query = useSubscriptions()
  const rows = SUBSCRIPTION_STATES.map((state): BreakdownRow => {
    const { label, icon } = SUBSCRIPTION_STATE_META[state]
    return {
      key: state,
      label,
      icon,
      count: query.data?.filter((s) => s.state === state).length ?? 0,
      link: { to: '/admin/subscriptions', search: { state } },
    }
  })
  return (
    <BreakdownCard
      title="Subscriptions by state"
      description="Venues with a package, by billing state."
      queries={[query]}
      rows={rows}
      empty="No subscriptions yet."
    />
  )
}

function VenuesByPackage() {
  const venuesQuery = usePlatformVenues()
  const subscriptionsQuery = useSubscriptions()
  const packagesQuery = usePackages()

  const venues = venuesQuery.data ?? []
  const packageOf = new Map(
    subscriptionsQuery.data?.map((sub) => [sub.venue_id, sub.package_id]),
  )
  const rows: BreakdownRow[] = [
    ...(packagesQuery.data ?? []).map((pkg) => ({
      key: pkg.id,
      label: pkg.name,
      icon: Package,
      count: venues.filter((venue) => packageOf.get(venue.id) === pkg.id).length,
      link: { to: '/admin/packages/$packageId', params: { packageId: pkg.id } } as const,
    })),
    {
      key: 'none',
      label: 'No package',
      icon: PackageX,
      count: venues.filter((venue) => !packageOf.has(venue.id)).length,
      link: { to: '/admin/venues' },
    },
  ]
  return (
    <BreakdownCard
      title="Venues by package"
      description="Venues without a package have the core features only."
      queries={[venuesQuery, subscriptionsQuery, packagesQuery]}
      rows={rows}
      empty="No venues yet."
    />
  )
}

interface BreakdownRow {
  key: string
  label: string
  icon: LucideIcon
  count: number
  link: LinkProps
}

/** Counts with their share of the total. One hue: the bars show size, not identity. */
function BreakdownCard({
  title,
  description,
  queries,
  rows,
  empty,
}: {
  title: string
  description: string
  queries: UseQueryResult[]
  rows: BreakdownRow[]
  empty: string
}) {
  const failed = queries.find((query) => query.isError && !query.data)
  const loading = queries.some((query) => !query.data)
  const total = rows.reduce((sum, row) => sum + row.count, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {failed ? (
          <ErrorState
            title="Could not load these numbers"
            error={failed.error}
            onRetry={() => {
              for (const query of queries) if (query.isError) void query.refetch()
            }}
          />
        ) : loading ? (
          <div className="space-y-4" role="status" aria-label={`Loading ${title}`}>
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-full" />
            ))}
          </div>
        ) : total === 0 ? (
          <EmptyState icon={Building2} title={empty} />
        ) : (
          <ul className="space-y-1">
            {rows.map((row) => (
              <li key={row.key}>
                <Link
                  {...row.link}
                  className="-mx-2 block rounded-md px-2 py-2 outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="flex items-center gap-2 text-sm">
                    <row.icon className="h-4 w-4 text-muted-foreground" aria-hidden />
                    <span className="min-w-0 truncate">{row.label}</span>
                    <span className="ml-auto font-medium tabular-nums">{row.count}</span>
                  </span>
                  <span
                    aria-hidden
                    className="mt-1.5 block h-2 overflow-hidden rounded-r bg-muted"
                  >
                    <span
                      className="block h-full rounded-r bg-primary"
                      style={{ width: `${(row.count / total) * 100}%` }}
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

function RecentVenues() {
  const query = usePlatformVenues()
  // The API returns the newest first.
  const recent = query.data?.slice(0, 5)

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base">Newest venues</CardTitle>
        <Button asChild variant="ghost" size="sm">
          <Link to="/admin/venues">
            All venues <ArrowRight />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        {recent ? (
          recent.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No venues yet"
              description="Create the first venue to invite its owner."
            />
          ) : (
            <ul className="divide-y">
              {recent.map((venue) => {
                const { icon: Icon, label } = VENUE_TYPE_META[venue.type]
                return (
                  <li key={venue.id}>
                    <Link
                      to="/admin/venues/$venueId"
                      params={{ venueId: venue.id }}
                      className="-mx-2 flex items-center gap-3 rounded-md px-2 py-3 outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">
                          {venue.name}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {label}, added {formatDate(venue.created_at)}
                        </span>
                      </span>
                      <StatusBadge meta={VENUE_STATUS_META[venue.status]} />
                    </Link>
                  </li>
                )
              })}
            </ul>
          )
        ) : query.isError ? (
          <ErrorState
            title="Could not load venues"
            error={query.error}
            onRetry={() => void query.refetch()}
          />
        ) : (
          <div className="space-y-3" role="status" aria-label="Loading venues">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
