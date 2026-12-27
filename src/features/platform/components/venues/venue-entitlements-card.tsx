import { Check, Gift, Info, type LucideIcon, Minus, ShieldMinus } from 'lucide-react'
import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorState } from '@/features/platform/components/shared/screen-state'
import {
  useFeatureCatalog,
  usePackages,
} from '@/features/platform/hooks/use-platform-packages'
import {
  useOverrideFeature,
  useVenueSubscription,
} from '@/features/platform/hooks/use-platform-subscriptions'
import type {
  FeatureDef,
  PlatformVenue,
  VenueSubscriptionView,
} from '@/features/platform/interfaces'
import {
  featureSource,
  type FeatureSource,
  groupByCategory,
} from '@/features/platform/lib/features'
import { categoryLabel, featureIcon } from '@/features/platform/lib/meta'
import { getApiErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/utils'

const SOURCE: Record<FeatureSource, { label: string; override: boolean }> = {
  core: { label: 'In every package', override: false },
  package: { label: 'From package', override: false },
  granted: { label: 'Granted to this venue', override: true },
  revoked: { label: 'Revoked from this venue', override: true },
  none: { label: 'Not in package', override: false },
}

export function VenueEntitlementsCard({ venue }: { venue: PlatformVenue }) {
  const viewQuery = useVenueSubscription(venue.id)
  const catalogQuery = useFeatureCatalog()
  const packagesQuery = usePackages()
  const queries = [viewQuery, catalogQuery, packagesQuery]

  const view = viewQuery.data
  const catalog = catalogQuery.data
  const packages = packagesQuery.data
  const failed = queries.find((query) => query.isError && !query.data)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Features</CardTitle>
        <CardDescription>
          What this venue can use now, and why. Grant or revoke a feature here without
          changing its package.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {view && catalog && packages ? (
          <div className="space-y-6">
            <Notice view={view} />
            {groupByCategory(catalog).map(({ category, features }) => (
              <section key={category} aria-label={categoryLabel(category)}>
                <h3 className="mb-1 font-sans text-sm font-medium text-muted-foreground">
                  {categoryLabel(category)}
                </h3>
                <ul className="divide-y">
                  {features.map((feature) => (
                    <FeatureRow
                      key={feature.key}
                      venue={venue}
                      feature={feature}
                      view={view}
                      source={featureSource(
                        feature,
                        view.subscription,
                        packages.find((p) => p.id === view.subscription?.package_id),
                      )}
                    />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : failed ? (
          <ErrorState
            title="Could not load the features"
            error={failed.error}
            onRetry={() => {
              for (const query of queries) if (query.isError) void query.refetch()
            }}
          />
        ) : (
          <div className="space-y-3" role="status" aria-label="Loading features">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function Notice({ view }: { view: VenueSubscriptionView }) {
  const message = !view.subscription
    ? 'Assign a package before granting or revoking features.'
    : !view.entitlements.active
      ? 'Optional features are off because of the subscription state. Changes here apply once it is active again.'
      : null
  if (!message) return null
  return (
    <p className="flex items-start gap-2 rounded-md bg-muted px-3 py-2.5 text-sm">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
      {message}
    </p>
  )
}

function FeatureRow({
  venue,
  feature,
  view,
  source,
}: {
  venue: PlatformVenue
  feature: FeatureDef
  view: VenueSubscriptionView
  source: FeatureSource
}) {
  const confirm = useConfirm()
  const override = useOverrideFeature(venue.id)

  const usable = view.entitlements.features[feature.key] === true
  const included = source === 'package' || source === 'granted'
  const op = included ? 'revoke' : 'grant'
  const Icon = featureIcon(feature.key)

  const apply = async () => {
    const ok = await confirm(
      op === 'grant'
        ? {
            title: `Grant ${feature.name} to ${venue.name}?`,
            description:
              'The venue gets this feature on top of its package, at no change in price, and keeps it if the package changes. You can revoke it later.',
            confirmLabel: 'Grant feature',
          }
        : {
            title: `Revoke ${feature.name} from ${venue.name}?`,
            description:
              'The venue loses this feature right away, and won’t get it back from any package until you grant it again.',
            confirmLabel: 'Revoke feature',
            tone: 'destructive',
          },
    )
    if (!ok) return
    try {
      await override.mutateAsync({ feature: feature.key, op })
      toast.success(
        op === 'grant'
          ? `${feature.name} granted to ${venue.name}`
          : `${feature.name} revoked from ${venue.name}`,
      )
    } catch (err) {
      toast.error(getApiErrorMessage(err, `Could not ${op} ${feature.name}`))
    }
  }

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
      <span
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
          usable ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground',
        )}
      >
        <Icon className="h-4 w-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1 basis-48">
        <p className="text-sm font-medium">{feature.name}</p>
        <p className="text-xs text-muted-foreground">
          {feature.description}
          {usable &&
            feature.owner_toggle &&
            !venue.modules[feature.key] &&
            '. The owner has it switched off.'}
        </p>
      </div>
      <Badge
        variant="outline"
        className={cn(
          'font-normal',
          SOURCE[source].override &&
            'border-champagne bg-champagne/40 font-medium dark:bg-champagne/15',
        )}
      >
        {SOURCE[source].label}
      </Badge>
      <UsableLabel usable={usable} />
      <div className="ml-auto flex justify-end sm:w-24">
        {source !== 'core' && (
          <Button
            size="sm"
            variant="outline"
            disabled={!view.subscription || override.isPending}
            onClick={() => void apply()}
            aria-label={`${op === 'grant' ? 'Grant' : 'Revoke'} ${feature.name}`}
          >
            {op === 'grant' ? <Gift /> : <ShieldMinus className="text-destructive" />}
            {op === 'grant' ? 'Grant' : 'Revoke'}
          </Button>
        )}
      </div>
    </li>
  )
}

/** The server's verdict; the owner may still have the feature switched off. */
function UsableLabel({ usable }: { usable: boolean }) {
  const Icon: LucideIcon = usable ? Check : Minus
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-xs font-medium sm:w-24',
        usable ? 'text-primary' : 'text-muted-foreground',
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden /> {usable ? 'Available' : 'Unavailable'}
    </span>
  )
}
