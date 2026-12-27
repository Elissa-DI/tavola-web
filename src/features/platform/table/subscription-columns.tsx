import type { ColumnDef } from '@tanstack/react-table'
import { Link } from '@tanstack/react-router'
import { ArrowRight, Building2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/features/platform/components/shared/status-badge'
import type { PlatformSubscription, PlatformVenue } from '@/features/platform/interfaces'
import { formatDate } from '@/features/platform/lib/format'
import { BILLING_CYCLE_LABEL, SUBSCRIPTION_STATE_META } from '@/features/platform/lib/meta'

export interface SubscriptionRow {
  subscription: PlatformSubscription
  /** Missing when the venue was removed or the venues couldn't be loaded. */
  venue: PlatformVenue | undefined
  packageName: string
}

export const subscriptionColumns: ColumnDef<SubscriptionRow>[] = [
  {
    id: 'venue',
    accessorFn: ({ venue, subscription }) =>
      venue ? `${venue.name} ${venue.slug}` : subscription.venue_id,
    header: 'Venue',
    cell: ({ row }) => {
      const { venue, subscription } = row.original
      return (
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Building2 className="h-4 w-4" aria-hidden />
          </span>
          <div className="min-w-36">
            {venue ? (
              <Link
                to="/admin/venues/$venueId"
                params={{ venueId: venue.id }}
                className="font-medium underline-offset-4 hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                {venue.name}
              </Link>
            ) : (
              <span className="text-muted-foreground">Unknown venue</span>
            )}
            <div className="font-mono text-xs text-muted-foreground">
              {venue?.slug ?? subscription.venue_id}
            </div>
          </div>
        </div>
      )
    },
  },
  {
    id: 'package',
    header: 'Package',
    cell: ({ row }) => row.original.packageName,
  },
  {
    id: 'state',
    header: 'State',
    cell: ({ row }) => (
      <StatusBadge meta={SUBSCRIPTION_STATE_META[row.original.subscription.state]} />
    ),
  },
  {
    id: 'billing',
    header: 'Billing',
    cell: ({ row }) => BILLING_CYCLE_LABEL[row.original.subscription.billing_cycle],
  },
  {
    id: 'period',
    header: 'Period ends',
    cell: ({ row }) => {
      const { state, current_period_end, grace_until } = row.original.subscription
      return (
        <div className="whitespace-nowrap">
          {formatDate(current_period_end)}
          {state === 'past_due' && grace_until && (
            <div className="text-xs text-muted-foreground">
              {new Date(grace_until) > new Date() ? 'Grace until' : 'Grace ended'}{' '}
              {formatDate(grace_until)}
            </div>
          )}
        </div>
      )
    },
  },
  {
    id: 'overrides',
    header: 'Overrides',
    cell: ({ row }) => {
      const { grants, revokes } = row.original.subscription
      if (grants.length + revokes.length === 0) {
        return <span className="text-muted-foreground">None</span>
      }
      return (
        <span className="whitespace-nowrap tabular-nums">
          {[
            grants.length && `${grants.length} granted`,
            revokes.length && `${revokes.length} revoked`,
          ]
            .filter(Boolean)
            .join(', ')}
        </span>
      )
    },
  },
  {
    id: 'actions',
    header: () => <div className="text-right">Actions</div>,
    cell: ({ row }) => {
      const { venue } = row.original
      if (!venue) return null
      return (
        <div className="flex justify-end" onClick={(e) => e.stopPropagation()}>
          <Button asChild size="icon" variant="ghost" title="Manage">
            <Link
              to="/admin/venues/$venueId"
              params={{ venueId: venue.id }}
              aria-label={`Manage the subscription of ${venue.name}`}
            >
              <ArrowRight />
            </Link>
          </Button>
        </div>
      )
    },
  },
]
