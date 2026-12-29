import { useNavigate } from '@tanstack/react-router'
import { Boxes, Building2, CircleCheck, CircleDollarSign, Plus, Puzzle, Star } from 'lucide-react'
import { useMemo, useState } from 'react'

import { DataTable, type SortOption, type TableFilter } from '@/components/data-table'
import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { Button } from '@/components/ui/button'
import {
  EmptyState,
  ErrorState,
} from '@/features/platform/components/shared/screen-state'
import {
  useFeatureCatalog,
  usePackages,
} from '@/features/platform/hooks/use-platform-packages'
import { useSubscriptions } from '@/features/platform/hooks/use-platform-subscriptions'
import { packageColumns, type PackageRow } from '@/features/platform/table/package-columns'
import { NewPackageDialog } from './new-package-dialog'

const SORTS: SortOption<PackageRow>[] = [
  { id: 'tier', label: 'Tier', value: ({ pkg }) => pkg.tier_rank },
  { id: 'name', label: 'Name', value: ({ pkg }) => pkg.name },
  { id: 'monthly', label: 'Monthly price', value: ({ pkg }) => pkg.monthly_cents },
  { id: 'annual', label: 'Annual price', value: ({ pkg }) => pkg.annual_cents },
  { id: 'venues', label: 'Venues', value: ({ venueCount }) => venueCount },
]

export function PackagesScreen() {
  const navigate = useNavigate()
  const packagesQuery = usePackages()
  const catalogQuery = useFeatureCatalog()
  const subscriptionsQuery = useSubscriptions()
  const [creating, setCreating] = useState(false)

  const packages = packagesQuery.data
  const subscriptions = subscriptionsQuery.data

  const rows = useMemo<PackageRow[]>(
    () =>
      (packages ?? []).map((pkg) => ({
        pkg,
        venueCount: subscriptions?.filter((sub) => sub.package_id === pkg.id).length,
      })),
    [packages, subscriptions],
  )

  const filters = useMemo<TableFilter<PackageRow>[]>(
    () => [
      {
        id: 'status',
        label: 'Status',
        type: 'select',
        icon: CircleCheck,
        options: [
          { value: 'active', label: 'Active' },
          { value: 'inactive', label: 'Inactive' },
        ],
        value: ({ pkg }) => (pkg.active ? 'active' : 'inactive'),
      },
      {
        id: 'default',
        label: 'Default package',
        type: 'select',
        icon: Star,
        options: [
          { value: 'yes', label: 'Yes' },
          { value: 'no', label: 'No' },
        ],
        value: ({ pkg }) => (pkg.is_default ? 'yes' : 'no'),
      },
      {
        id: 'feature',
        label: 'Includes',
        type: 'select',
        icon: Puzzle,
        options: (catalogQuery.data ?? [])
          .filter((f) => f.kind === 'optional')
          .map((f) => ({ value: f.key, label: f.name })),
        value: ({ pkg }) => pkg.features,
      },
      {
        id: 'monthly',
        label: 'Monthly price',
        type: 'money',
        icon: CircleDollarSign,
        value: ({ pkg }) => pkg.monthly_cents,
      },
      {
        id: 'annual',
        label: 'Annual price',
        type: 'money',
        icon: CircleDollarSign,
        value: ({ pkg }) => pkg.annual_cents,
      },
      {
        id: 'venues',
        label: 'Number of venues',
        type: 'number',
        icon: Building2,
        value: ({ venueCount }) => venueCount,
      },
    ],
    [catalogQuery.data],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Packages"
        description="The plans venues can be on: what they cost and what they include."
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus /> New package
          </Button>
        }
      />

      <StatGrid
        loading={
          packagesQuery.isLoading || catalogQuery.isLoading || subscriptionsQuery.isLoading
        }
        stats={[
          {
            label: 'Packages',
            value: packages?.length ?? '—',
            icon: Boxes,
            accent: 'primary',
          },
          {
            label: 'Active',
            value: packages?.filter((p) => p.active).length ?? '—',
            icon: CircleCheck,
            accent: 'emerald',
            hint: 'Assignable to venues',
          },
          {
            label: 'On a package',
            value: subscriptions?.length ?? '—',
            icon: Building2,
            accent: 'champagne',
            hint: 'Canceled ones included',
          },
          {
            label: 'Optional features',
            value: catalogQuery.data?.filter((f) => f.kind === 'optional').length ?? '—',
            icon: Puzzle,
            accent: 'sky',
          },
        ]}
      />

      <DataTable
        columns={packageColumns}
        data={rows}
        loading={packagesQuery.isLoading}
        searchColumn="package"
        searchPlaceholder="Search by name or key…"
        filters={filters}
        sorts={SORTS}
        onRowClick={({ pkg }) =>
          void navigate({
            to: '/admin/packages/$packageId',
            params: { packageId: pkg.id },
          })
        }
        emptyState={
          !packages && packagesQuery.isError ? (
            <ErrorState
              title="Could not load packages"
              error={packagesQuery.error}
              onRetry={() => void packagesQuery.refetch()}
            />
          ) : (
            <EmptyState
              icon={Boxes}
              title="No packages yet"
              description="Create one, then choose its features."
            />
          )
        }
      />

      <NewPackageDialog
        open={creating}
        onOpenChange={setCreating}
        packages={packages ?? []}
      />
    </div>
  )
}
