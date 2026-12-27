import { StatusBadge } from '@/features/platform/components/shared/status-badge'
import type { PlatformPackage } from '@/features/platform/interfaces'
import { PACKAGE_META } from '@/features/platform/lib/meta'

export function PackageBadges({ pkg }: { pkg: PlatformPackage }) {
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      <StatusBadge meta={pkg.active ? PACKAGE_META.active : PACKAGE_META.inactive} />
      {pkg.is_default && <StatusBadge meta={PACKAGE_META.default} />}
    </span>
  )
}
