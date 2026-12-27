/**
 * Loyalty contracts — mirrored from the Go backend (tavola-backend
 * internal/domain/loyalty.go and guest.go). Money is integer minor units
 * (*_cents). The whole surface is gated on the loyalty feature: when it is not
 * entitled the API answers 402, which the UI turns into an "enable" empty state.
 */

export type ProgramType =
  | 'points'
  | 'stamp'
  | 'tier'
  | 'birthday'
  | 'welcome'
  | 'referral'
  | 'happy_hour'
  | 'occasion'

export interface LoyaltyProgram {
  id: string
  venue_id: string
  type: ProgramType
  name: string
  description?: string
  active: boolean
  config?: unknown
  starts_at?: string | null
  ends_at?: string | null
  created_at: string
  updated_at: string
}

export interface PointsConfig {
  earn_basis: 'spend' | 'visit'
  points_per_unit: number
  unit_cents: number
  redeem_points: number
  redeem_value_cents: number
}

export type PromotionKind = 'percent' | 'amount'

export interface Promotion {
  id: string
  venue_id: string
  name: string
  code?: string
  kind: PromotionKind
  percent_bps: number
  amount_cents: number
  min_spend_cents: number
  max_discount_cents: number
  active: boolean
  auto_apply: boolean
  usage_limit: number
  per_guest_limit: number
  used_count: number
  starts_at?: string | null
  ends_at?: string | null
  created_at: string
  updated_at: string
}

export type GuestStage =
  | 'prospect'
  | 'first_time'
  | 'returning'
  | 'regular'
  | 'vip'
  | 'at_risk'
  | 'churned'

export interface Guest {
  id: string
  venue_id: string
  name?: string
  email?: string
  phone?: string
  birthday?: string | null
  email_opt_in: boolean
  sms_opt_in: boolean
  visit_count: number
  total_spent_cents: number
  points_balance: number
  tier?: string
  stage: GuestStage
  first_visit_at?: string | null
  last_visit_at?: string | null
  created_at: string
  updated_at: string
}

export type RewardKind =
  | 'points_earned'
  | 'points_redeemed'
  | 'stamp'
  | 'reward_granted'
  | 'tier_changed'
  | 'promotion'

export interface GuestReward {
  id: string
  venue_id: string
  guest_id: string
  program_id?: string | null
  kind: RewardKind
  points_delta: number
  description?: string
  invoice_id?: string | null
  created_at: string
}

export interface LifecycleSettings {
  regular_visits: number
  vip_spend_cents: number
  at_risk_days: number
  churn_days: number
  winback_days: number
  birthday_window: number
  welcome_enabled: boolean
}

// ─── Request payloads (snake_case) ──────────────────────────────────────────
export interface ProgramPayload {
  type: ProgramType
  name: string
  description?: string
  active: boolean
  config?: unknown
  starts_at?: string | null
  ends_at?: string | null
}

export interface PromotionPayload {
  name: string
  code?: string
  kind: PromotionKind
  percent_bps: number
  amount_cents: number
  min_spend_cents: number
  max_discount_cents: number
  active: boolean
  auto_apply: boolean
  usage_limit: number
  per_guest_limit: number
}

export interface GuestPayload {
  name?: string
  email?: string
  phone?: string
  birthday?: string
  email_opt_in: boolean
  sms_opt_in: boolean
}

export interface RedeemResult {
  code?: string
  [key: string]: unknown
}

/** Result of applying a promotion / best automatic discount to an invoice. */
export interface ApplyResult {
  invoice?: unknown
  discount_name: string
  discount_cents: number
}

// ─── Typed program configs (mirror domain/loyalty.go) ───────────────────────
export interface StampConfig {
  threshold: number
  reward_description: string
  reward_value_cents: number
}

export interface TierRow {
  name: string
  min_cents: number
  min_visits: number
  discount_bps: number
}

export interface TierConfig {
  basis: 'spend' | 'visits'
  period_days: number
  tiers: TierRow[]
}

export interface BirthdayConfig {
  reward_description: string
  reward_value_cents: number
}

/** Program types the backend engine does NOT yet reward automatically. */
export const INERT_PROGRAM_TYPES: ProgramType[] = [
  'welcome',
  'referral',
  'happy_hour',
  'occasion',
]
