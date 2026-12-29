import { useConfirm } from '@/components/confirm-dialog'
import { useSetPackageFeature } from '@/features/platform/hooks/use-platform-packages'
import type { FeatureDef, PlatformPackage } from '@/features/platform/interfaces'
import { plural } from '@/features/platform/lib/format'
import { run } from '@/features/platform/lib/run'

/** Adds a feature to a package, or removes it once the admin confirms. */
export function useFeatureToggle(
  pkg: PlatformPackage,
  feature: FeatureDef,
  venueCount: number | undefined,
) {
  const confirm = useConfirm()
  const setFeature = useSetPackageFeature(pkg.id)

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
    await run(
      setFeature.mutateAsync({ feature: feature.key, op: on ? 'add' : 'remove' }),
      on ? `${feature.name} added to ${pkg.name}` : `${feature.name} removed from ${pkg.name}`,
      `Could not update ${feature.name}`,
    )
  }
  return { toggle, pending: setFeature.isPending }
}
