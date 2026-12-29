import { useNavigate } from '@tanstack/react-router'
import {
  AlertTriangle,
  Boxes,
  CalendarDays,
  CircleCheck,
  CircleX,
  CreditCard,
  Hourglass,
  Puzzle,
} from 'lucide-react'
import { useMemo } from 'react'

import { DataTable, type SortOption, type TableFilter } from '@/components/data-table'
import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import {
  EmptyState,
  ErrorState,
} from '@/features/platform/components/shared/screen-state'
import { usePackages } from '@/features/platform/hooks/use-platform-packages'
import { useSubscriptions } from '@/features/platform/hooks/use-platform-subscriptions'
import { usePlatformVenues } from '@/features/platform/hooks/use-platform-venues'
import {
  BILLING_CYCLES,
  SUBSCRIPTION_STATES,
  type SubscriptionState,
} from '@/features/platform/interfaces'
import { BILLING_CYCLE_LABEL, SUBSCRIPTION_STATE_META } from '@/features/platform/lib/meta'
import {
  subscriptionColumns,
  type SubscriptionRow,
} from '@/features/platform/table/subscription-columns'

const SORTS: SortOption<SubscriptionRow>[] = [
  { id: 'venue', label: 'Venue', value: ({ venue }) => venue?.name },
  { id: 'package', label: 'Package', value: ({ packageName }) => packageName },
  { id: 'period', label: 'Period end', value: (r) => r.subscription.current_period_end },
  { id: 'created', label: 'Start date', value: (r) => r.subscription.created_at },
]

export function SubscriptionsScreen({ initialState }: { initialState?: SubscriptionState }) {
  const navigate = useNavigate()
  const subscriptionsQuery = useSubscriptions()
  const venuesQuery = usePlatformVenues()
  const packagesQuery = usePackages()

  const venues = venuesQuery.data
  const packages = packagesQuery.data
  // A deleted venue keeps its subscription for a restore, but it is not listed.
  const subscriptions = useMemo(() => {
    if (!venues) return subscriptionsQuery.data
    const ids = new Set(venues.map((venue) => venue.id))
    return subscriptionsQuery.data?.filter((s) => ids.has(s.venue_id))
  }, [subscriptionsQuery.data, venues])
  // Names come from the other two lists; wait for them rather than flash ids.
  const loading =
    subscriptionsQuery.isLoading || venuesQuery.isLoading || packagesQuery.isLoading

  const rows = useMemo<SubscriptionRow[]>(() => {
    const venueById = new Map(venues?.map((venue) => [venue.id, venue]))
    const packageNames = new Map(packages?.map((pkg) => [pkg.id, pkg.name]))
    return (subscriptions ?? []).map((subscription) => ({
        subscription,
        venue: venueById.get(subscription.venue_id),
        packageName: packageNames.get(subscription.package_id) ?? subscription.package_key,
      }))
  }, [subscriptions, venues, packages])

  const filters = useMemo<TableFilter<SubscriptionRow>[]>(
    () => [
      {
        id: 'state',
        label: 'State',
        type: 'select',
        icon: CircleCheck,
        options: SUBSCRIPTION_STATES.map((value) => ({
          value,
          label: SUBSCRIPTION_STATE_META[value].label,
        })),
        value: (r) => r.subscription.state,
      },
      {
        id: 'package',
        label: 'Package',
        type: 'select',
        icon: Boxes,
        options: (packages ?? []).map((p) => ({ value: p.id, label: p.name })),
        value: (r) => r.subscription.package_id,
      },
      {
        id: 'billing',
        label: 'Billing',
        type: 'select',
        icon: CreditCard,
        options: BILLING_CYCLES.map((value) => ({ value, label: BILLING_CYCLE_LABEL[value] })),
        value: (r) => r.subscription.billing_cycle,
      },
      {
        id: 'overrides',
        label: 'Overrides',
        type: 'select',
        icon: Puzzle,
        options: [
          { value: 'granted', label: 'Extra features' },
          { value: 'revoked', label: 'Removed features' },
        ],
        value: ({ subscription: s }) => [
          ...(s.grants.length ? ['granted'] : []),
          ...(s.revokes.length ? ['revoked'] : []),
        ],
      },
      {
        id: 'period',
        label: 'Period ends',
        type: 'date',
        icon: CalendarDays,
        value: (r) => r.subscription.current_period_end,
      },
      {
        id: 'created',
        label: 'Started',
        type: 'date',
        icon: CalendarDays,
        value: (r) => r.subscription.created_at,
      },
    ],
    [packages],
  )

  const count = (wanted: SubscriptionState) =>
    subscriptions?.filter((s) => s.state === wanted).length ?? '—'

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscriptions"
        description="Every venue’s package and billing state. Open a venue to change them."
      />

      <StatGrid
        loading={subscriptionsQuery.isLoading}
        stats={[
          { label: 'Active', value: count('active'), icon: CircleCheck, accent: 'emerald' },
          { label: 'Trialing', value: count('trialing'), icon: Hourglass, accent: 'sky' },
          { label: 'Past due', value: count('past_due'), icon: AlertTriangle, accent: 'amber' },
          { label: 'Canceled', value: count('canceled'), icon: CircleX, accent: 'rose' },
        ]}
      />

      <DataTable
        columns={subscriptionColumns}
        data={rows}
        loading={loading}
        searchColumn="venue"
        searchPlaceholder="Search by venue…"
        filters={filters}
        sorts={SORTS}
        initialFilters={initialState && { values: { state: [initialState] } }}
        onRowClick={({ venue }) => {
          if (!venue) return
          void navigate({ to: '/admin/venues/$venueId', params: { venueId: venue.id } })
        }}
        emptyState={
          !subscriptions && subscriptionsQuery.isError ? (
            <ErrorState
              title="Could not load subscriptions"
              error={subscriptionsQuery.error}
              onRetry={() => void subscriptionsQuery.refetch()}
            />
          ) : (
            <EmptyState
              icon={CreditCard}
              title="No subscriptions yet"
              description="A venue appears here once you assign it a package."
            />
          )
        }
      />
    </div>
  )
}
