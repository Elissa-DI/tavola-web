import { useNavigate } from '@tanstack/react-router'
import { Boxes, Building2, CircleCheck, Plus, Puzzle } from 'lucide-react'
import { useMemo, useState } from 'react'

import { DataTable } from '@/components/data-table'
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
          ) : packages?.length ? (
            <EmptyState
              icon={Boxes}
              title="No packages match"
              description="Try another search."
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
