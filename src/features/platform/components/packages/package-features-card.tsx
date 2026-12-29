import { ArrowRightLeft } from 'lucide-react'
import { useState } from 'react'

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
import { useFeatureToggle } from '@/features/platform/hooks/use-feature-toggle'
import { useFeatureCatalog } from '@/features/platform/hooks/use-platform-packages'
import type { FeatureDef, PlatformPackage } from '@/features/platform/interfaces'
import { groupByCategory } from '@/features/platform/lib/features'
import { categoryLabel, featureIcon } from '@/features/platform/lib/meta'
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
  const { toggle, pending } = useFeatureToggle(pkg, feature, venueCount)
  const core = feature.kind === 'core'
  const included = core || pkg.features.includes(feature.key)
  const Icon = featureIcon(feature.key)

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
            disabled={pending}
            onCheckedChange={(on) => void toggle(on)}
            aria-label={`Include ${feature.name}`}
          />
        </>
      )}
    </li>
  )
}
