import { useNavigate } from '@tanstack/react-router'
import { Ban, Building2, CircleCheck, CirclePause, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'

import { DataTable } from '@/components/data-table'
import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { Button } from '@/components/ui/button'
import { FilterSelect } from '@/features/platform/components/shared/filter-select'
import {
  EmptyState,
  ErrorState,
} from '@/features/platform/components/shared/screen-state'
import { usePackages } from '@/features/platform/hooks/use-platform-packages'
import { useSubscriptions } from '@/features/platform/hooks/use-platform-subscriptions'
import { usePlatformVenues } from '@/features/platform/hooks/use-platform-venues'
import { VENUE_STATUSES, type VenueStatus } from '@/features/platform/interfaces'
import { VENUE_STATUS_META } from '@/features/platform/lib/meta'
import { venueColumns, type VenueRow } from '@/features/platform/table/venue-columns'
import { VenueFormDialog } from './venue-form-dialog'

const STATUS_OPTIONS = VENUE_STATUSES.map((value) => ({
  value,
  label: VENUE_STATUS_META[value].label,
}))

interface VenuesScreenProps {
  status: VenueStatus | undefined
  onStatusChange: (status: VenueStatus | undefined) => void
}

export function VenuesScreen({ status, onStatusChange }: VenuesScreenProps) {
  const navigate = useNavigate()
  const venuesQuery = usePlatformVenues()
  const { data: subscriptions } = useSubscriptions()
  const { data: packages } = usePackages()
  const [creating, setCreating] = useState(false)

  const venues = venuesQuery.data

  const rows = useMemo<VenueRow[]>(() => {
    const packageNames = new Map(packages?.map((pkg) => [pkg.id, pkg.name]))
    const byVenue = new Map(subscriptions?.map((sub) => [sub.venue_id, sub]))
    return (venues ?? [])
      .filter((venue) => !status || venue.status === status)
      .map((venue) => {
        const sub = byVenue.get(venue.id)
        return {
          venue,
          packageName: sub
            ? (packageNames.get(sub.package_id) ?? sub.package_key)
            : subscriptions && null,
        }
      })
  }, [venues, subscriptions, packages, status])

  const count = (wanted?: VenueStatus) =>
    venues ? venues.filter((v) => !wanted || v.status === wanted).length : '—'

  return (
    <div className="space-y-6">
      <PageHeader
        title="Venues"
        description="Every venue on Tavola, with its package and status."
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

      <DataTable
        columns={venueColumns}
        data={rows}
        loading={venuesQuery.isLoading}
        searchColumn="venue"
        searchPlaceholder="Search by name or slug…"
        toolbar={
          <FilterSelect
            label="Filter by status"
            allLabel="All statuses"
            value={status}
            options={STATUS_OPTIONS}
            onChange={onStatusChange}
          />
        }
        onRowClick={({ venue }) =>
          void navigate({ to: '/admin/venues/$venueId', params: { venueId: venue.id } })
        }
        emptyState={
          !venues && venuesQuery.isError ? (
            <ErrorState
              title="Could not load venues"
              error={venuesQuery.error}
              onRetry={() => void venuesQuery.refetch()}
            />
          ) : venues?.length ? (
            <EmptyState
              icon={Building2}
              title="No venues match"
              description="Try another search or status."
            />
          ) : (
            <EmptyState
              icon={Building2}
              title="No venues yet"
              description="Create the first venue to invite its owner."
            />
          )
        }
      />

      <VenueFormDialog open={creating} onOpenChange={setCreating} />
    </div>
  )
}
