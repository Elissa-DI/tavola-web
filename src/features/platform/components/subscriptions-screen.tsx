import { useNavigate } from '@tanstack/react-router'
import { AlertTriangle, CircleCheck, CircleX, CreditCard, Hourglass } from 'lucide-react'
import { useMemo } from 'react'

import { DataTable } from '@/components/data-table'
import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { FilterSelect } from '@/features/platform/components/shared/filter-select'
import {
  EmptyState,
  ErrorState,
} from '@/features/platform/components/shared/screen-state'
import { usePackages } from '@/features/platform/hooks/use-platform-packages'
import { useSubscriptions } from '@/features/platform/hooks/use-platform-subscriptions'
import { usePlatformVenues } from '@/features/platform/hooks/use-platform-venues'
import {
  SUBSCRIPTION_STATES,
  type SubscriptionState,
} from '@/features/platform/interfaces'
import { SUBSCRIPTION_STATE_META } from '@/features/platform/lib/meta'
import {
  subscriptionColumns,
  type SubscriptionRow,
} from '@/features/platform/table/subscription-columns'

const STATE_OPTIONS = SUBSCRIPTION_STATES.map((value) => ({
  value,
  label: SUBSCRIPTION_STATE_META[value].label,
}))

interface SubscriptionsScreenProps {
  state: SubscriptionState | undefined
  onStateChange: (state: SubscriptionState | undefined) => void
}

export function SubscriptionsScreen({ state, onStateChange }: SubscriptionsScreenProps) {
  const navigate = useNavigate()
  const subscriptionsQuery = useSubscriptions()
  const venuesQuery = usePlatformVenues()
  const packagesQuery = usePackages()

  const subscriptions = subscriptionsQuery.data
  const venues = venuesQuery.data
  const packages = packagesQuery.data
  // Names come from the other two lists; wait for them rather than flash ids.
  const loading =
    subscriptionsQuery.isLoading || venuesQuery.isLoading || packagesQuery.isLoading

  const rows = useMemo<SubscriptionRow[]>(() => {
    const venueById = new Map(venues?.map((venue) => [venue.id, venue]))
    const packageNames = new Map(packages?.map((pkg) => [pkg.id, pkg.name]))
    return (subscriptions ?? [])
      .filter((subscription) => !state || subscription.state === state)
      .map((subscription) => ({
        subscription,
        venue: venueById.get(subscription.venue_id),
        packageName: packageNames.get(subscription.package_id) ?? subscription.package_key,
      }))
  }, [subscriptions, venues, packages, state])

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
        toolbar={
          <FilterSelect
            label="Filter by state"
            allLabel="All states"
            value={state}
            options={STATE_OPTIONS}
            onChange={onStateChange}
          />
        }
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
          ) : subscriptions?.length ? (
            <EmptyState
              icon={CreditCard}
              title="No subscriptions match"
              description="Try another search or state."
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
