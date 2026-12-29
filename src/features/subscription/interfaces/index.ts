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

export type BillingCycle = 'monthly' | 'annual'

/** The venue's subscription row. Absent when it never had a plan. */
export interface Subscription {
  package_id: string
  package_key: string
  state: SubscriptionState
  billing_cycle: BillingCycle
  provider: string
  trial_ends_at?: string
  current_period_start?: string
  current_period_end?: string
  grace_until?: string
  /** A downgrade waiting for the paid period to end. */
  pending_package_key?: string
  pending_billing_cycle?: BillingCycle
  pending_change_at?: string
}

export interface OwnerEntitlements {
  entitlements: Entitlements
  subscription?: Subscription | null
  features: FeatureStatus[]
}

export interface ToggleFeatureRequest {
  feature: FeatureKey
  enabled: boolean
}

// ─── Plans and payments (internal/service/billing_service.go) ───────────────
export interface Plan {
  id: string
  key: string
  name: string
  description: string
  tier_rank: number
  monthly_cents: number
  annual_cents: number
  active: boolean
  quotas: Record<string, number> | null
  features: FeatureKey[] | null
}

export interface PlanCatalog {
  packages: Plan[]
  currency: string
  subscription: Subscription | null
  /** False while no payment provider is connected. */
  checkout_available: boolean
  /** Payments are simulated: no money moves. */
  test_mode: boolean
}

export type CheckoutKind = 'new' | 'renewal' | 'upgrade' | 'downgrade'

export interface PlanFeature {
  key: FeatureKey
  name: string
  description: string
}

export interface PlanQuote {
  kind: CheckoutKind
  price_cents: number
  credit_cents: number
  /** Due now. Zero for a downgrade, which is paid when it starts. */
  amount_cents: number
  period_start: string
  period_end: string
  /** Set when a renewal is asked for too early. */
  renews_from?: string
  package: Plan
  billing_cycle: BillingCycle
  currency: string
  gained: PlanFeature[] | null
  lost: (PlanFeature & { in_use: boolean })[] | null
  quota_conflicts: { key: string; used: number; limit: number }[] | null
}

export type SubscriptionPaymentStatus =
  | 'pending'
  | 'processing'
  | 'succeeded'
  | 'failed'
  | 'expired'

export type CheckoutMethod = 'mobile_money' | 'card'

export interface SubscriptionPayment {
  id: string
  package_name: string
  billing_cycle: BillingCycle
  kind: CheckoutKind
  status: SubscriptionPaymentStatus
  is_test: boolean
  method?: CheckoutMethod
  currency: string
  price_cents: number
  credit_cents: number
  amount_cents: number
  period_start: string
  period_end: string
  error?: string
  paid_at?: string
  created_at: string
}

export interface PlanChoice {
  package_key: string
  billing_cycle: BillingCycle
}

export interface CheckoutRequest extends PlanChoice {
  idempotency_key: string
}

export interface ConfirmPaymentRequest {
  method: CheckoutMethod
  /** Read by the test provider only. */
  simulate?: 'approve' | 'decline'
}
