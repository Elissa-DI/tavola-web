/**
 * Subscription (venue-owner) contracts — mirrored from the Go backend
 * (tavola-backend internal/service/subscription_service.go OwnerEntitlements and
 * internal/domain/entitlement.go).
 */

export type FeatureKey =
  | 'menu'
  | 'tables'
  | 'orders'
  | 'invoices'
  | 'loyalty'
  | 'free_appetizer'
  | 'ai_assistant'
  | 'reviews'
  | 'staff'
  | 'remote_order'
  | 'reservations'
  | 'dedicated_instance'
  | string

export type FeatureKind = 'core' | 'optional'

export type SubscriptionState = 'trialing' | 'active' | 'past_due' | 'canceled'

export interface Entitlements {
  venue_id: string
  package_key: string
  package_name: string
  state: SubscriptionState
  active: boolean
  features: Record<string, boolean>
  quotas: Record<string, number>
}

/** One row of the owner's entitlement view (FeatureDef flattened + state). */
export interface FeatureStatus {
  key: FeatureKey
  name: string
  description: string
  category: string
  kind: FeatureKind
  owner_toggle: boolean
  entitled: boolean
  enabled: boolean
  locked: boolean
}

export interface OwnerEntitlements {
  entitlements: Entitlements
  features: FeatureStatus[]
}

export interface ToggleFeatureRequest {
  feature: FeatureKey
  enabled: boolean
}
