import type { ColumnDef } from '@tanstack/react-table'
import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/features/platform/components/shared/status-badge'
import { VenueActions } from '@/features/platform/components/venues/venue-actions'
import { VenueStatusActions } from '@/features/platform/components/venues/venue-status-actions'
import type { PlatformVenue } from '@/features/platform/interfaces'
import { formatDate } from '@/features/platform/lib/format'
import { VENUE_STATUS_META } from '@/features/platform/lib/meta'
import { VenueTypeIcon, VenueTypeName } from '@/features/platform/lib/venue-types'

export interface VenueRow {
  venue: PlatformVenue
  /** null: no package. undefined: subscriptions couldn't be loaded. */
  packageName: string | null | undefined
}

export const venueColumns: ColumnDef<VenueRow>[] = [
  {
    id: 'venue',
    // Searches by name or by the slug staff sign in with.
    accessorFn: ({ venue }) => `${venue.name} ${venue.slug}`,
    header: 'Venue',
    cell: ({ row }) => {
      const { venue } = row.original
      return (
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <VenueTypeIcon type={venue.type} className="h-4 w-4" />
          </span>
          <div className="min-w-36">
            <Link
              to="/admin/venues/$venueId"
              params={{ venueId: venue.id }}
              className="font-medium underline-offset-4 hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              {venue.name}
            </Link>
            <div className="font-mono text-xs text-muted-foreground">{venue.slug}</div>
          </div>
        </div>
      )
    },
  },
  {
    id: 'type',
    header: 'Type',
    cell: ({ row }) => <VenueTypeName type={row.original.venue.type} />,
  },
  {
    id: 'package',
    header: 'Package',
    cell: ({ row }) => {
      const { packageName } = row.original
      if (packageName) return packageName
      return (
        <span className="text-muted-foreground">
          {packageName === null ? 'No package' : '—'}
        </span>
      )
    },
  },
  {
    id: 'status',
    header: 'Status',
    cell: ({ row }) => <StatusBadge meta={VENUE_STATUS_META[row.original.venue.status]} />,
  },
  {
    id: 'created',
    header: 'Created',
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-muted-foreground">
        {formatDate(row.original.venue.created_at)}
      </span>
    ),
  },
  {
    id: 'actions',
    header: () => <div className="text-right">Actions</div>,
    cell: ({ row }) => {
      const { venue } = row.original
      return (
        // The row itself opens the venue.
        <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <VenueStatusActions venue={venue} compact />
          <VenueActions venue={venue} compact />
          <Button asChild size="icon" variant="ghost" title="Open">
            <Link
              to="/admin/venues/$venueId"
              params={{ venueId: venue.id }}
              aria-label={`Open ${venue.name}`}
            >
              <ArrowRight />
            </Link>
          </Button>
        </div>
      )
    },
  },
]
