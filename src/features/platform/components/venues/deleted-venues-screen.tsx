import { Link } from '@tanstack/react-router'
import type { ColumnDef } from '@tanstack/react-table'
import { ArchiveRestore, ArrowLeft, CalendarDays, CalendarX, Shapes, Trash2 } from 'lucide-react'
import { useMemo } from 'react'

import { useConfirm } from '@/components/confirm-dialog'
import { DataTable, type SortOption, type TableFilter } from '@/components/data-table'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { EmptyState, ErrorState } from '@/features/platform/components/shared/screen-state'
import {
  useDeletedVenues,
  useRestoreVenue,
  useVenueTypes,
} from '@/features/platform/hooks/use-console'
import type { DeletedVenue } from '@/features/platform/interfaces/console'
import { formatDate, formatDateTime } from '@/features/platform/lib/format'
import { run } from '@/features/platform/lib/run'
import { VenueTypeIcon, VenueTypeName } from '@/features/platform/lib/venue-types'

const canRestore = (venue: DeletedVenue) => new Date(venue.purge_after) > new Date()

const columns: ColumnDef<DeletedVenue>[] = [
  {
    id: 'venue',
    accessorFn: (venue) => `${venue.name} ${venue.slug}`,
    header: 'Venue',
    cell: ({ row: { original: venue } }) => (
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <VenueTypeIcon type={venue.type} className="h-4 w-4" />
        </span>
        <div className="min-w-36">
          <div className="font-medium">{venue.name}</div>
          <div className="font-mono text-xs text-muted-foreground">{venue.slug}</div>
        </div>
      </div>
    ),
  },
  {
    id: 'type',
    header: 'Type',
    cell: ({ row }) => <VenueTypeName type={row.original.type} />,
  },
  {
    id: 'deleted',
    header: 'Deleted',
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-muted-foreground">
        {formatDateTime(row.original.deleted_at)}
      </span>
    ),
  },
  {
    id: 'purge',
    header: 'Can be restored until',
    cell: ({ row }) => (
      <span className="whitespace-nowrap">{formatDate(row.original.purge_after)}</span>
    ),
  },
  {
    id: 'actions',
    header: () => <div className="text-right">Actions</div>,
    cell: ({ row }) => <RestoreButton venue={row.original} />,
  },
]
const SORTS: SortOption<DeletedVenue>[] = [
  { id: 'purge', label: 'Restore date', value: (v) => v.purge_after },
  { id: 'deleted', label: 'Date deleted', value: (v) => v.deleted_at },
  { id: 'name', label: 'Name', value: (v) => v.name },
]

export function DeletedVenuesScreen() {
  const query = useDeletedVenues()
  const { data: types } = useVenueTypes()
  const filters = useMemo<TableFilter<DeletedVenue>[]>(
    () => [
      {
        id: 'type',
        label: 'Type',
        type: 'select',
        icon: Shapes,
        options: (types ?? []).map((t) => ({ value: t.key, label: t.name })),
        value: (v) => v.type,
      },
      {
        id: 'deleted',
        label: 'Date deleted',
        type: 'date',
        icon: CalendarDays,
        value: (v) => v.deleted_at,
      },
      {
        id: 'purge',
        label: 'Can be restored until',
        type: 'date',
        icon: CalendarX,
        value: (v) => v.purge_after,
      },
    ],
    [types],
  )

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild className="-ml-3">
        <Link to="/admin/venues">
          <ArrowLeft /> Venues
        </Link>
      </Button>
      <PageHeader
        title="Deleted venues"
        description="A deleted venue can be restored with all its data for 30 days."
      />
      <DataTable
        columns={columns}
        data={query.data ?? []}
        loading={query.isPending}
        searchColumn="venue"
        searchPlaceholder="Search by name or slug…"
        filters={filters}
        sorts={SORTS}
        emptyState={
          query.isError ? (
            <ErrorState
              title="Could not load the deleted venues"
              error={query.error}
              onRetry={() => void query.refetch()}
            />
          ) : (
            <EmptyState
              icon={Trash2}
              title="No deleted venues"
              description="Venues you delete wait here for 30 days."
            />
          )
        }
      />
    </div>
  )
}

function RestoreButton({ venue }: { venue: DeletedVenue }) {
  const confirm = useConfirm()
  const restore = useRestoreVenue()

  const submit = async () => {
    const ok = await confirm({
      title: `Restore ${venue.name}?`,
      description:
        venue.status === 'active'
          ? 'Its staff can sign in again and its guest pages come back online.'
          : `It comes back ${venue.status}, as it was. Reactivate it to let its staff in.`,
      confirmLabel: 'Restore venue',
    })
    if (ok) {
      await run(
        restore.mutateAsync(venue.id),
        `${venue.name} restored`,
        'Could not restore the venue',
      )
    }
  }

  return (
    <div className="flex justify-end">
      <Button
        variant="outline"
        size="sm"
        disabled={restore.isPending || !canRestore(venue)}
        title={canRestore(venue) ? undefined : 'The 30 days to restore it are over'}
        onClick={() => void submit()}
      >
        <ArchiveRestore /> {restore.isPending ? 'Restoring…' : 'Restore'}
      </Button>
    </div>
  )
}
