/**
 * Platform console DTOs, mirrored (snake_case) from the Go backend:
 * internal/service/{platform,venue,subscription}_service.go and
 * internal/domain/{platform,venue,entitlement}.go.
 */

// ─── Admin auth ─────────────────────────────────────────────────────────────
export interface PlatformAdmin {
  id: string
  email: string
  name: string
  status: string
  must_change_password: boolean
  password_changed_at?: string
  locked_until?: string
  created_at: string
  updated_at: string
}

export interface PlatformAuthResult {
  access_token: string
  refresh_token: string
  expires_in: number
  must_change_password: boolean
  admin: PlatformAdmin
}

export interface PlatformLoginRequest {
  email: string
  password: string
}

export interface PlatformChangePasswordRequest {
  current_password: string
  new_password: string
}

// ─── Venues ─────────────────────────────────────────────────────────────────
export const VENUE_STATUSES = ['active', 'suspended', 'closed'] as const
export type VenueStatus = (typeof VENUE_STATUSES)[number]

export const VENUE_TYPES = ['restaurant', 'bar', 'cafe', 'hybrid'] as const
export type VenueType = (typeof VENUE_TYPES)[number]

export interface PlatformVenue {
  id: string
  name: string
  slug: string
  type: VenueType
  deployment: 'pooled' | 'dedicated'
  status: VenueStatus
  /** The owner's own on/off switches, keyed by feature. */
  modules: Record<string, boolean>
  created_at: string
  updated_at: string
}

export interface CreateVenueRequest {
  venue_name: string
  venue_type: VenueType
  owner_email: string
  first_name: string
  last_name: string
}

export interface CreateVenueResult {
  venue: PlatformVenue
  owner: { id: string; email: string; first_name: string; last_name: string }
}

// ─── Feature catalog & packages ─────────────────────────────────────────────
export interface FeatureDef {
  key: string
  name: string
  description: string
  category: string
  kind: 'core' | 'optional'
  /** The venue owner can switch it on and off once entitled. */
  owner_toggle: boolean
}

export interface PlatformPackage {
  id: string
  key: string
  name: string
  description: string
  tier_rank: number
  monthly_cents: number
  annual_cents: number
  is_default: boolean
  active: boolean
  /** Limits by key; an absent or negative value means unlimited. */
  quotas: Record<string, number>
  /** Optional features only: core features are implicit in every package. */
  features: string[]
  created_at: string
  updated_at: string
}

/** PUT replaces every field, so callers always send the full set. */
export interface UpdatePackageRequest {
  name: string
  description: string
  tier_rank: number
  monthly_cents: number
  annual_cents: number
  is_default: boolean
  active: boolean
  quotas: Record<string, number>
}

export interface CreatePackageRequest extends UpdatePackageRequest {
  key: string
  features: string[]
}

// ─── Subscriptions ──────────────────────────────────────────────────────────
export const SUBSCRIPTION_STATES = ['trialing', 'active', 'past_due', 'canceled'] as const
export type SubscriptionState = (typeof SUBSCRIPTION_STATES)[number]

export const BILLING_CYCLES = ['monthly', 'annual'] as const
export type BillingCycle = (typeof BILLING_CYCLES)[number]

export interface PlatformSubscription {
  id: string
  venue_id: string
  package_id: string
  package_key: string
  state: SubscriptionState
  billing_cycle: BillingCycle
  trial_ends_at?: string
  current_period_end?: string
  grace_until?: string
  canceled_at?: string
  provider: string
  provider_ref?: string
  /** Per-venue overrides; a feature is in at most one of the two lists. */
  grants: string[]
  revokes: string[]
  created_at: string
  updated_at: string
}

/** What the venue may use right now, resolved by the server. */
export interface Entitlements {
  venue_id: string
  package_key: string
  package_name: string
  state: SubscriptionState
  /** False once canceled, past its grace window, or without a subscription. */
  active: boolean
  features: Record<string, boolean>
  quotas: Record<string, number>
}

export interface VenueSubscriptionView {
  subscription: PlatformSubscription | null
  entitlements: Entitlements
}

export interface AssignPackageRequest {
  package_key: string
  billing_cycle: BillingCycle
}

export interface SetSubscriptionStateRequest {
  state: SubscriptionState
  /** Only read for past_due. Omitted means 7 days; 0 means no grace. */
  grace_days?: number
}

// ─── Dedicated-instance provisioning ────────────────────────────────────────
export const PROVISIONING_STATUSES = [
  'none',
  'requested',
  'in_progress',
  'active',
  'failed',
] as const
export type ProvisioningStatus = (typeof PROVISIONING_STATUSES)[number]

export interface Provisioning {
  venue_id: string
  status: ProvisioningStatus
  notes?: string
  requested_at?: string
  activated_at?: string
  updated_at: string
}

export interface UpdateProvisioningRequest {
  status: ProvisioningStatus
  notes: string
}
