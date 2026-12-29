import { Link, useNavigate } from '@tanstack/react-router'
import {
  Ban,
  Boxes,
  Building2,
  CalendarDays,
  CircleCheck,
  CirclePause,
  Plus,
  Server,
  Shapes,
  Trash2,
} from 'lucide-react'
import { useMemo, useState } from 'react'

import { DataTable, type SortOption, type TableFilter } from '@/components/data-table'
import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { Button } from '@/components/ui/button'
import {
  EmptyState,
  ErrorState,
} from '@/features/platform/components/shared/screen-state'
import { useVenueTypes } from '@/features/platform/hooks/use-console'
import { usePackages } from '@/features/platform/hooks/use-platform-packages'
import { useSubscriptions } from '@/features/platform/hooks/use-platform-subscriptions'
import { usePlatformVenues } from '@/features/platform/hooks/use-platform-venues'
import { VENUE_STATUSES, type VenueStatus } from '@/features/platform/interfaces'
import { VENUE_STATUS_META } from '@/features/platform/lib/meta'
import { venueColumns, type VenueRow } from '@/features/platform/table/venue-columns'
import { VenueFormDialog } from './venue-form-dialog'

const NO_PACKAGE = 'none'

const SORTS: SortOption<VenueRow>[] = [
  { id: 'name', label: 'Name', value: ({ venue }) => venue.name },
  { id: 'created', label: 'Date added', value: ({ venue }) => venue.created_at },
  { id: 'package', label: 'Package', value: ({ packageName }) => packageName },
]

export function VenuesScreen({ initialStatus }: { initialStatus?: VenueStatus }) {
  const navigate = useNavigate()
  const venuesQuery = usePlatformVenues()
  const { data: subscriptions } = useSubscriptions()
  const { data: packages } = usePackages()
  const { data: types } = useVenueTypes()
  const [creating, setCreating] = useState(false)

  const venues = venuesQuery.data

  const rows = useMemo<VenueRow[]>(() => {
    const packageNames = new Map(packages?.map((pkg) => [pkg.id, pkg.name]))
    const byVenue = new Map(subscriptions?.map((sub) => [sub.venue_id, sub]))
    return (venues ?? []).map((venue) => {
        const sub = byVenue.get(venue.id)
        return {
          venue,
          packageName: sub
            ? (packageNames.get(sub.package_id) ?? sub.package_key)
            : subscriptions && null,
        }
      })
  }, [venues, subscriptions, packages])

  const filters = useMemo<TableFilter<VenueRow>[]>(
    () => [
      {
        id: 'status',
        label: 'Status',
        type: 'select',
        icon: CircleCheck,
        options: VENUE_STATUSES.map((value) => ({
          value,
          label: VENUE_STATUS_META[value].label,
        })),
        value: ({ venue }) => venue.status,
      },
      {
        id: 'type',
        label: 'Type',
        type: 'select',
        icon: Shapes,
        options: (types ?? []).map((t) => ({ value: t.key, label: t.name })),
        value: ({ venue }) => venue.type,
      },
      {
        id: 'package',
        label: 'Package',
        type: 'select',
        icon: Boxes,
        options: [
          ...(packages ?? []).map((p) => ({ value: p.name, label: p.name })),
          { value: NO_PACKAGE, label: 'No package' },
        ],
        value: ({ packageName }) => (packageName === null ? NO_PACKAGE : packageName),
      },
      {
        id: 'deployment',
        label: 'Deployment',
        type: 'select',
        icon: Server,
        options: [
          { value: 'pooled', label: 'Shared' },
          { value: 'dedicated', label: 'Dedicated' },
        ],
        value: ({ venue }) => venue.deployment,
      },
      {
        id: 'created',
        label: 'Date added',
        type: 'date',
        icon: CalendarDays,
        value: ({ venue }) => venue.created_at,
      },
    ],
    [types, packages],
  )

  const count = (wanted?: VenueStatus) =>
    venues ? venues.filter((v) => !wanted || v.status === wanted).length : '—'

  return (
    <div className="space-y-6">
      <PageHeader
        title="Venues"
        description="Every venue on Tavola, with its package and status."
        actions={
          <>
            <Button asChild variant="outline">
              <Link to="/admin/venues/deleted">
                <Trash2 /> Deleted venues
              </Link>
            </Button>
            <Button onClick={() => setCreating(true)}>
              <Plus /> New venue
            </Button>
          </>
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
        filters={filters}
        sorts={SORTS}
        initialFilters={initialStatus && { values: { status: [initialStatus] } }}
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
