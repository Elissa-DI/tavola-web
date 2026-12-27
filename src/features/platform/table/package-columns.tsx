import type { ColumnDef } from '@tanstack/react-table'
import { Link } from '@tanstack/react-router'
import { Package, Pencil } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { DeletePackageButton } from '@/features/platform/components/packages/delete-package-button'
import { PackageBadges } from '@/features/platform/components/packages/package-badges'
import type { PlatformPackage } from '@/features/platform/interfaces'
import { formatMoney } from '@/features/platform/lib/format'

export interface PackageRow {
  pkg: PlatformPackage
  /** Undefined when the subscriptions couldn't be loaded. */
  venueCount: number | undefined
}

export const packageColumns: ColumnDef<PackageRow>[] = [
  {
    id: 'package',
    accessorFn: ({ pkg }) => `${pkg.name} ${pkg.key}`,
    header: 'Package',
    cell: ({ row }) => {
      const { pkg } = row.original
      return (
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Package className="h-4 w-4" aria-hidden />
          </span>
          <div className="min-w-36">
            <Link
              to="/admin/packages/$packageId"
              params={{ packageId: pkg.id }}
              className="font-medium underline-offset-4 hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              {pkg.name}
            </Link>
            <div className="font-mono text-xs text-muted-foreground">{pkg.key}</div>
          </div>
        </div>
      )
    },
  },
  {
    id: 'monthly',
    header: 'Monthly',
    cell: ({ row }) => (
      <span className="tabular-nums">{formatMoney(row.original.pkg.monthly_cents)}</span>
    ),
  },
  {
    id: 'annual',
    header: 'Annual',
    cell: ({ row }) => (
      <span className="tabular-nums">{formatMoney(row.original.pkg.annual_cents)}</span>
    ),
  },
  {
    id: 'features',
    header: 'Optional features',
    cell: ({ row }) => (
      <span className="tabular-nums">{row.original.pkg.features.length}</span>
    ),
  },
  {
    id: 'venues',
    header: 'Venues',
    cell: ({ row }) => (
      <span className="tabular-nums">{row.original.venueCount ?? '—'}</span>
    ),
  },
  {
    id: 'status',
    header: 'Status',
    cell: ({ row }) => <PackageBadges pkg={row.original.pkg} />,
  },
  {
    id: 'actions',
    header: () => <div className="text-right">Actions</div>,
    cell: ({ row }) => {
      const { pkg, venueCount } = row.original
      return (
        // The row itself opens the package.
        <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <Button asChild size="icon" variant="ghost" title="Edit">
            <Link
              to="/admin/packages/$packageId"
              params={{ packageId: pkg.id }}
              aria-label={`Edit ${pkg.name}`}
            >
              <Pencil />
            </Link>
          </Button>
          <DeletePackageButton pkg={pkg} venueCount={venueCount} compact />
        </div>
      )
    },
  },
]
