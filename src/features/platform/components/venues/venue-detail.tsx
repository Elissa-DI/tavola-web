import { Link } from '@tanstack/react-router'
import { ArrowLeft, SearchX } from 'lucide-react'

import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  DetailItem,
  DetailList,
} from '@/features/platform/components/shared/detail-list'
import {
  EmptyState,
  ErrorState,
} from '@/features/platform/components/shared/screen-state'
import { StatusBadge } from '@/features/platform/components/shared/status-badge'
import { usePlatformVenue } from '@/features/platform/hooks/use-platform-venues'
import type { PlatformVenue } from '@/features/platform/interfaces'
import { formatDate } from '@/features/platform/lib/format'
import { VENUE_STATUS_META, VENUE_TYPE_META } from '@/features/platform/lib/meta'
import { VenueEntitlementsCard } from './venue-entitlements-card'
import { VenueProvisioningCard } from './venue-provisioning-card'
import { VenueStatusActions } from './venue-status-actions'
import { VenueSubscriptionCard } from './venue-subscription-card'

export function VenueDetail({ venueId }: { venueId: string }) {
  const venueQuery = usePlatformVenue(venueId)
  const venue = venueQuery.data

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild className="-ml-3">
        <Link to="/admin/venues">
          <ArrowLeft /> Venues
        </Link>
      </Button>

      {venue ? (
        <VenueContent venue={venue} />
      ) : venueQuery.isLoading ? (
        <VenueSkeleton />
      ) : venueQuery.isError ? (
        <Card>
          <ErrorState
            title="Could not load this venue"
            error={venueQuery.error}
            onRetry={() => void venueQuery.refetch()}
          />
        </Card>
      ) : (
        <Card>
          <EmptyState
            icon={SearchX}
            title="Venue not found"
            description="It may have been removed, or the link is wrong."
          />
        </Card>
      )}
    </div>
  )
}

function VenueContent({ venue }: { venue: PlatformVenue }) {
  return (
    <>
      <PageHeader
        title={venue.name}
        description={`${VENUE_TYPE_META[venue.type].label}, on Tavola since ${formatDate(venue.created_at)}`}
        actions={<VenueStatusActions venue={venue} />}
      />
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <VenueSubscriptionCard venue={venue} />
          <VenueEntitlementsCard venue={venue} />
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Venue</CardTitle>
            </CardHeader>
            <CardContent>
              <DetailList>
                <DetailItem label="Status">
                  <StatusBadge meta={VENUE_STATUS_META[venue.status]} />
                </DetailItem>
                <DetailItem label="Slug">
                  <code className="select-all font-mono text-xs">{venue.slug}</code>
                </DetailItem>
                <DetailItem label="Deployment">
                  {venue.deployment === 'dedicated' ? 'Dedicated' : 'Shared'}
                </DetailItem>
                <DetailItem label="Last updated">{formatDate(venue.updated_at)}</DetailItem>
                <DetailItem label="Venue ID">
                  <code className="select-all break-all font-mono text-xs font-normal">
                    {venue.id}
                  </code>
                </DetailItem>
              </DetailList>
            </CardContent>
          </Card>
          <VenueProvisioningCard venue={venue} />
        </div>
      </div>
    </>
  )
}

function VenueSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading venue">
      <div className="space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-80 lg:col-span-2" />
        <Skeleton className="h-80" />
      </div>
    </div>
  )
}
