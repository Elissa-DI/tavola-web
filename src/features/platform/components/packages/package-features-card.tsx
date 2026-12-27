import { ArrowRightLeft } from 'lucide-react'
import { useState } from 'react'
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
import { Switch } from '@/components/ui/switch'
import { ErrorState } from '@/features/platform/components/shared/screen-state'
import {
  useFeatureCatalog,
  useSetPackageFeature,
} from '@/features/platform/hooks/use-platform-packages'
import type { FeatureDef, PlatformPackage } from '@/features/platform/interfaces'
import { groupByCategory } from '@/features/platform/lib/features'
import { plural } from '@/features/platform/lib/format'
import { categoryLabel, featureIcon } from '@/features/platform/lib/meta'
import { getApiErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import { MoveFeatureDialog } from './move-feature-dialog'

interface PackageFeaturesCardProps {
  pkg: PlatformPackage
  venueCount: number | undefined
}

export function PackageFeaturesCard({ pkg, venueCount }: PackageFeaturesCardProps) {
  const catalogQuery = useFeatureCatalog()
  const [moving, setMoving] = useState<FeatureDef | null>(null)
  const catalog = catalogQuery.data

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Features</CardTitle>
        <CardDescription>
          Changes save as you make them and reach every venue on this package right away.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {catalog ? (
          <div className="space-y-6">
            {groupByCategory(catalog).map(({ category, features }) => (
              <section key={category} aria-label={categoryLabel(category)}>
                <h3 className="mb-1 font-sans text-sm font-medium text-muted-foreground">
                  {categoryLabel(category)}
                </h3>
                <ul className="divide-y">
                  {features.map((feature) => (
                    <FeatureRow
                      key={feature.key}
                      pkg={pkg}
                      feature={feature}
                      venueCount={venueCount}
                      onMove={() => setMoving(feature)}
                    />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : catalogQuery.isError ? (
          <ErrorState
            title="Could not load the feature catalog"
            error={catalogQuery.error}
            onRetry={() => void catalogQuery.refetch()}
          />
        ) : (
          <div className="space-y-3" role="status" aria-label="Loading features">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        )}
      </CardContent>

      <MoveFeatureDialog
        pkg={pkg}
        feature={moving}
        venueCount={venueCount}
        onClose={() => setMoving(null)}
      />
    </Card>
  )
}

function FeatureRow({
  pkg,
  feature,
  venueCount,
  onMove,
}: {
  pkg: PlatformPackage
  feature: FeatureDef
  venueCount: number | undefined
  onMove: () => void
}) {
  const confirm = useConfirm()
  const setFeature = useSetPackageFeature(pkg.id)

  const core = feature.kind === 'core'
  const included = core || pkg.features.includes(feature.key)
  const Icon = featureIcon(feature.key)

  const toggle = async (on: boolean) => {
    if (!on) {
      const ok = await confirm({
        title: `Remove ${feature.name} from ${pkg.name}?`,
        description: venueCount
          ? `${plural(venueCount, 'venue is', 'venues are')} on this package. They lose the feature right away unless it was granted to them individually.`
          : 'No venue is on this package, so nobody loses the feature today.',
        confirmLabel: 'Remove feature',
        tone: 'destructive',
      })
      if (!ok) return
    }
    try {
      await setFeature.mutateAsync({ feature: feature.key, op: on ? 'add' : 'remove' })
      toast.success(
        on
          ? `${feature.name} added to ${pkg.name}`
          : `${feature.name} removed from ${pkg.name}`,
      )
    } catch (err) {
      toast.error(getApiErrorMessage(err, `Could not update ${feature.name}`))
    }
  }

  return (
    <li className="flex items-center gap-3 py-3">
      <span
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
          included ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground',
        )}
      >
        <Icon className="h-4 w-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{feature.name}</p>
        <p className="text-xs text-muted-foreground">{feature.description}</p>
      </div>
      {core ? (
        <Badge variant="outline" className="font-normal">
          Always included
        </Badge>
      ) : (
        <>
          {included && (
            <Button
              size="icon"
              variant="ghost"
              aria-label={`Move ${feature.name} to another package`}
              title="Move to another package"
              onClick={onMove}
            >
              <ArrowRightLeft />
            </Button>
          )}
          <Switch
            checked={included}
            disabled={setFeature.isPending}
            onCheckedChange={(on) => void toggle(on)}
            aria-label={`Include ${feature.name}`}
          />
        </>
      )}
    </li>
  )
}
