import { Link, useNavigate } from '@tanstack/react-router'
import { ArrowLeft, Building2, CalendarDays, CalendarRange, Puzzle, SearchX } from 'lucide-react'

import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  EmptyState,
  ErrorState,
} from '@/features/platform/components/shared/screen-state'
import { usePackage } from '@/features/platform/hooks/use-platform-packages'
import { useSubscriptions } from '@/features/platform/hooks/use-platform-subscriptions'
import type { PlatformPackage } from '@/features/platform/interfaces'
import { formatMoney } from '@/features/platform/lib/format'
import { statusOf } from '@/lib/api-error'
import { DeletePackageButton } from './delete-package-button'
import { PackageBadges } from './package-badges'
import { PackageFeaturesCard } from './package-features-card'
import { PackageForm } from './package-form'

export function PackageDetail({ packageId }: { packageId: string }) {
  const query = usePackage(packageId)
  // 400 is a malformed id in the URL.
  const missing = [400, 404].includes(statusOf(query.error) ?? 0)

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild className="-ml-3">
        <Link to="/admin/packages">
          <ArrowLeft /> Packages
        </Link>
      </Button>

      {missing ? (
        <Card>
          <EmptyState
            icon={SearchX}
            title="Package not found"
            description="It may have been deleted, or the link is wrong."
          />
        </Card>
      ) : query.data ? (
        <PackageContent pkg={query.data} />
      ) : query.isError ? (
        <Card>
          <ErrorState
            title="Could not load this package"
            error={query.error}
            onRetry={() => void query.refetch()}
          />
        </Card>
      ) : (
        <PackageSkeleton />
      )}
    </div>
  )
}

function PackageContent({ pkg }: { pkg: PlatformPackage }) {
  const navigate = useNavigate()
  const { data: subscriptions, isLoading } = useSubscriptions()
  const venueCount = subscriptions?.filter((sub) => sub.package_id === pkg.id).length

  return (
    <>
      <PageHeader
        title={pkg.name}
        description={pkg.description || undefined}
        actions={
          <>
            <PackageBadges pkg={pkg} />
            <DeletePackageButton
              pkg={pkg}
              venueCount={venueCount}
              onDeleted={() => void navigate({ to: '/admin/packages', replace: true })}
            />
          </>
        }
      />
      <StatGrid
        loading={isLoading}
        stats={[
          {
            label: 'Monthly price',
            value: formatMoney(pkg.monthly_cents),
            icon: CalendarDays,
            accent: 'primary',
          },
          {
            label: 'Annual price',
            value: formatMoney(pkg.annual_cents),
            icon: CalendarRange,
            accent: 'champagne',
          },
          {
            label: 'Venues',
            value: venueCount ?? '—',
            icon: Building2,
            accent: 'emerald',
            hint: 'Canceled ones included',
          },
          {
            label: 'Optional features',
            value: pkg.features.length,
            icon: Puzzle,
            accent: 'sky',
            hint: 'Besides the core ones',
          },
        ]}
      />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <PackageForm pkg={pkg} />
        <PackageFeaturesCard pkg={pkg} venueCount={venueCount} />
      </div>
    </>
  )
}

function PackageSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading package">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-96" />
        <Skeleton className="h-96" />
      </div>
    </div>
  )
}
