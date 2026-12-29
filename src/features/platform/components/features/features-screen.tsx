import type { ColumnDef } from '@tanstack/react-table'
import { Boxes, Building2, CircleCheck, Layers, Puzzle, ToggleRight } from 'lucide-react'
import { useMemo } from 'react'

import { DataTable, type SortOption, type TableFilter } from '@/components/data-table'
import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { ErrorState } from '@/features/platform/components/shared/screen-state'
import { useFeatureUsage } from '@/features/platform/hooks/use-console'
import { useFeatureToggle } from '@/features/platform/hooks/use-feature-toggle'
import { useFeatureCatalog, usePackages } from '@/features/platform/hooks/use-platform-packages'
import { useSubscriptions } from '@/features/platform/hooks/use-platform-subscriptions'
import type { FeatureDef, PlatformPackage } from '@/features/platform/interfaces'
import { categoryLabel, featureIcon } from '@/features/platform/lib/meta'

interface FeatureRow {
  feature: FeatureDef
  packageIds: string[]
  /** undefined: the counts couldn't be loaded. */
  entitled: number | undefined
  enabled: number | undefined
}

const SORTS: SortOption<FeatureRow>[] = [
  { id: 'name', label: 'Name', value: (r) => r.feature.name },
  { id: 'entitled', label: 'Venues that can use it', value: (r) => r.entitled },
  { id: 'enabled', label: 'Venues using it', value: (r) => r.enabled },
]

export function FeaturesScreen() {
  const catalog = useFeatureCatalog()
  const packagesQuery = usePackages()
  const usage = useFeatureUsage()
  const { data: subscriptions } = useSubscriptions()
  const packages = packagesQuery.data

  const rows = useMemo<FeatureRow[]>(() => {
    const byKey = new Map(usage.data?.map((u) => [u.feature, u]))
    return (catalog.data ?? []).map((feature) => ({
      feature,
      packageIds: (packages ?? [])
        .filter((p) => feature.kind === 'core' || p.features.includes(feature.key))
        .map((p) => p.id),
      entitled: byKey.get(feature.key)?.entitled,
      enabled: byKey.get(feature.key)?.enabled,
    }))
  }, [catalog.data, packages, usage.data])

  const columns = useMemo<ColumnDef<FeatureRow>[]>(() => {
    const venuesOn = (pkg: PlatformPackage) =>
      subscriptions?.filter((s) => s.package_id === pkg.id).length
    return [
      {
        id: 'feature',
        accessorFn: ({ feature }) => `${feature.name} ${feature.description} ${feature.key}`,
        header: 'Feature',
        cell: ({ row }) => {
          const { feature } = row.original
          const Icon = featureIcon(feature.key)
          return (
            <div className="flex min-w-64 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <div className="font-medium">{feature.name}</div>
                <div className="text-xs text-muted-foreground">{feature.description}</div>
              </div>
            </div>
          )
        },
      },
      {
        id: 'category',
        header: 'Category',
        cell: ({ row }) => categoryLabel(row.original.feature.category),
      },
      {
        id: 'usage',
        header: 'Venues using it',
        cell: ({ row }) => {
          const { entitled, enabled } = row.original
          return entitled === undefined ? (
            '—'
          ) : (
            <span className="whitespace-nowrap tabular-nums">
              {enabled} of {entitled} that can
            </span>
          )
        },
      },
      ...(packages ?? []).map((pkg): ColumnDef<FeatureRow> => ({
        id: `package-${pkg.id}`,
        header: pkg.name,
        cell: ({ row }) => (
          <PackageCell pkg={pkg} feature={row.original.feature} venueCount={venuesOn(pkg)} />
        ),
      })),
    ]
  }, [packages, subscriptions])

  const filters = useMemo<TableFilter<FeatureRow>[]>(
    () => [
      {
        id: 'kind',
        label: 'Kind',
        type: 'select',
        icon: Puzzle,
        options: [
          { value: 'core', label: 'In every package' },
          { value: 'optional', label: 'Optional' },
        ],
        value: (r) => r.feature.kind,
      },
      {
        id: 'category',
        label: 'Category',
        type: 'select',
        icon: Layers,
        options: [...new Set(catalog.data?.map((f) => f.category))].map((value) => ({
          value,
          label: categoryLabel(value),
        })),
        value: (r) => r.feature.category,
      },
      {
        id: 'package',
        label: 'Included in',
        type: 'select',
        icon: Boxes,
        options: (packages ?? []).map((p) => ({ value: p.id, label: p.name })),
        value: (r) => r.packageIds,
      },
      {
        id: 'enabled',
        label: 'Venues using it',
        type: 'number',
        icon: Building2,
        value: (r) => r.enabled,
      },
    ],
    [catalog.data, packages],
  )

  const failed = [catalog, packagesQuery].find((q) => q.isError && !q.data)
  const optional = catalog.data?.filter((f) => f.kind === 'optional')

  return (
    <div className="space-y-6">
      <PageHeader
        title="Features"
        description="What Tavola offers, which packages include it, and how many venues use it."
      />
      <StatGrid
        loading={catalog.isPending || packagesQuery.isPending}
        stats={[
          {
            label: 'Features',
            value: catalog.data?.length ?? '—',
            icon: Puzzle,
            accent: 'primary',
          },
          {
            label: 'In every package',
            value: catalog.data?.filter((f) => f.kind === 'core').length ?? '—',
            icon: CircleCheck,
            accent: 'emerald',
          },
          {
            label: 'Optional',
            value: optional?.length ?? '—',
            icon: ToggleRight,
            accent: 'sky',
          },
          { label: 'Packages', value: packages?.length ?? '—', icon: Boxes, accent: 'champagne' },
        ]}
      />
      <DataTable
        columns={columns}
        data={failed ? [] : rows}
        loading={catalog.isPending || packagesQuery.isPending}
        searchColumn="feature"
        searchPlaceholder="Search features…"
        filters={filters}
        sorts={SORTS}
        pageSize={20}
        emptyState={
          failed ? (
            <ErrorState
              title="Could not load the features"
              error={failed.error}
              onRetry={() => void failed.refetch()}
            />
          ) : undefined
        }
      />
    </div>
  )
}

function PackageCell({
  pkg,
  feature,
  venueCount,
}: {
  pkg: PlatformPackage
  feature: FeatureDef
  venueCount: number | undefined
}) {
  const { toggle, pending } = useFeatureToggle(pkg, feature, venueCount)
  if (feature.kind === 'core') {
    return (
      <Badge variant="outline" className="whitespace-nowrap font-normal">
        Always
      </Badge>
    )
  }
  return (
    <Switch
      checked={pkg.features.includes(feature.key)}
      disabled={pending}
      onCheckedChange={(on) => void toggle(on)}
      aria-label={`Include ${feature.name} in ${pkg.name}`}
    />
  )
}
