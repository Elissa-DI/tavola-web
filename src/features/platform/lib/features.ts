import type {
  FeatureDef,
  PlatformPackage,
  PlatformSubscription,
} from '@/features/platform/interfaces'

export interface FeatureGroup {
  category: string
  features: FeatureDef[]
}

/** Group the catalog by category, keeping the server's order. */
export function groupByCategory(features: FeatureDef[]): FeatureGroup[] {
  const groups = new Map<string, FeatureDef[]>()
  for (const feature of features) {
    groups.set(feature.category, [...(groups.get(feature.category) ?? []), feature])
  }
  return [...groups].map(([category, items]) => ({ category, features: items }))
}

export type FeatureSource = 'core' | 'package' | 'granted' | 'revoked' | 'none'

/**
 * Why a venue does or doesn't have a feature. This only labels the origin; what
 * the venue may use right now is the server's `entitlements`.
 */
export function featureSource(
  feature: FeatureDef,
  subscription: PlatformSubscription | null,
  pkg: PlatformPackage | undefined,
): FeatureSource {
  if (feature.kind === 'core') return 'core'
  if (subscription?.revokes.includes(feature.key)) return 'revoked'
  if (subscription?.grants.includes(feature.key)) return 'granted'
  return pkg?.features.includes(feature.key) ? 'package' : 'none'
}

/** Optional features a venue would get from a package once its overrides apply. */
export function featuresWithOverrides(
  pkg: PlatformPackage | undefined,
  subscription: PlatformSubscription | null,
): Set<string> {
  const keys = new Set([...(pkg?.features ?? []), ...(subscription?.grants ?? [])])
  for (const key of subscription?.revokes ?? []) keys.delete(key)
  return keys
}
