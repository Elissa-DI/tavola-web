import { Link } from '@tanstack/react-router'
import { ArrowLeftRight, Info, PackagePlus, PackageX, RefreshCcwDot } from 'lucide-react'
import { useState } from 'react'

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
  DetailItem,
  DetailList,
} from '@/features/platform/components/shared/detail-list'
import {
  EmptyState,
  ErrorState,
} from '@/features/platform/components/shared/screen-state'
import { StatusBadge } from '@/features/platform/components/shared/status-badge'
import { usePackages } from '@/features/platform/hooks/use-platform-packages'
import { useVenueSubscription } from '@/features/platform/hooks/use-platform-subscriptions'
import type {
  PlatformPackage,
  PlatformSubscription,
  PlatformVenue,
  VenueSubscriptionView,
} from '@/features/platform/interfaces'
import { formatDate, formatMoney } from '@/features/platform/lib/format'
import {
  BILLING_CYCLE_LABEL,
  quotaLabel,
  SUBSCRIPTION_STATE_META,
} from '@/features/platform/lib/meta'
import { AssignPackageDialog } from './assign-package-dialog'
import { SubscriptionStateDialog } from './subscription-state-dialog'

export function VenueSubscriptionCard({ venue }: { venue: PlatformVenue }) {
  const viewQuery = useVenueSubscription(venue.id)
  const { data: packages } = usePackages()
  const [assigning, setAssigning] = useState(false)
  const [changingState, setChangingState] = useState(false)

  const view = viewQuery.data
  const subscription = view?.subscription ?? null
  const pkg = packages?.find((p) => p.id === subscription?.package_id)

  return (
    <Card>
      <CardHeader className="gap-3 space-y-0 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <CardTitle className="text-base">Subscription</CardTitle>
          <CardDescription>The package this venue is on and its billing state.</CardDescription>
        </div>
        {subscription && (
          <div className="flex flex-wrap gap-2 sm:shrink-0">
            <Button variant="outline" size="sm" onClick={() => setChangingState(true)}>
              <RefreshCcwDot /> Change state
            </Button>
            <Button size="sm" onClick={() => setAssigning(true)}>
              <ArrowLeftRight /> Change package
            </Button>
          </div>
        )}
      </CardHeader>
      <CardContent>
        {view ? (
          subscription ? (
            <SubscriptionSummary view={view} subscription={subscription} pkg={pkg} />
          ) : (
            <EmptyState
              icon={PackageX}
              title="No package assigned"
              description="This venue has the core features only."
              action={
                <Button onClick={() => setAssigning(true)}>
                  <PackagePlus /> Assign a package
                </Button>
              }
            />
          )
        ) : viewQuery.isError ? (
          <ErrorState
            title="Could not load the subscription"
            error={viewQuery.error}
            onRetry={() => void viewQuery.refetch()}
          />
        ) : (
          <div className="space-y-3" role="status" aria-label="Loading subscription">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-6 w-full" />
            ))}
          </div>
        )}
      </CardContent>

      {view && (
        <AssignPackageDialog
          open={assigning}
          onOpenChange={setAssigning}
          venue={venue}
          subscription={subscription}
        />
      )}
      {subscription && (
        <SubscriptionStateDialog
          open={changingState}
          onOpenChange={setChangingState}
          venue={venue}
          subscription={subscription}
        />
      )}
    </Card>
  )
}

function SubscriptionSummary({
  view: { entitlements },
  subscription,
  pkg,
}: {
  view: VenueSubscriptionView
  subscription: PlatformSubscription
  pkg: PlatformPackage | undefined
}) {
  const cycle = BILLING_CYCLE_LABEL[subscription.billing_cycle]
  const price =
    pkg &&
    formatMoney(
      subscription.billing_cycle === 'annual' ? pkg.annual_cents : pkg.monthly_cents,
    )
  const quotas = Object.entries(entitlements.quotas).filter(([, limit]) => limit >= 0)

  return (
    <div className="space-y-4">
      <StateNotice subscription={subscription} active={entitlements.active} />
      <DetailList>
        <DetailItem label="Package">
          <Link
            to="/admin/packages/$packageId"
            params={{ packageId: subscription.package_id }}
            className="text-primary underline-offset-4 hover:underline"
          >
            {entitlements.package_name || subscription.package_key}
          </Link>
        </DetailItem>
        <DetailItem label="State">
          <StatusBadge meta={SUBSCRIPTION_STATE_META[subscription.state]} />
        </DetailItem>
        <DetailItem label="Billing">{price ? `${cycle}, ${price}` : cycle}</DetailItem>
        {subscription.trial_ends_at && (
          <DetailItem label="Trial ends">{formatDate(subscription.trial_ends_at)}</DetailItem>
        )}
        <DetailItem label="Current period ends">
          {formatDate(subscription.current_period_end)}
        </DetailItem>
        {subscription.canceled_at && (
          <DetailItem label="Canceled on">{formatDate(subscription.canceled_at)}</DetailItem>
        )}
        <DetailItem label="Limits">
          {quotas.length
            ? quotas.map(([key, limit]) => (
                <div key={key}>
                  {quotaLabel(key)}: <span className="tabular-nums">{limit}</span>
                </div>
              ))
            : 'Unlimited'}
        </DetailItem>
        <DetailItem label="Billed through">
          <span className="capitalize">{subscription.provider}</span>
          {subscription.provider_ref && ` (${subscription.provider_ref})`}
        </DetailItem>
      </DetailList>
    </div>
  )
}

/** Says what a past-due or canceled subscription means for the venue today. */
function StateNotice({
  subscription: { state, grace_until },
  active,
}: {
  subscription: PlatformSubscription
  active: boolean
}) {
  let message: string | null = null
  if (state === 'past_due') {
    message = active
      ? `Payment is past due. Optional features stay on until ${formatDate(grace_until)}.`
      : 'Payment is past due and the grace period is over. Only core features work.'
  } else if (state === 'canceled') {
    message = 'This subscription is canceled. Only core features work.'
  }
  if (!message) return null
  return (
    <p className="flex items-start gap-2 rounded-md bg-amber-500/10 px-3 py-2.5 text-sm">
      <Info
        className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400"
        aria-hidden
      />
      {message}
    </p>
  )
}
