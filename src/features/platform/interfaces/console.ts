/**
 * Console DTOs, mirrored (snake_case) from the Go backend:
 * internal/domain/platform_console.go and internal/service/platform_*.go.
 */
import type { PlatformAdmin, PlatformVenue } from '.'

// ─── Venue users ────────────────────────────────────────────────────────────
export interface PlatformUser {
  id: string
  venue_id: string
  venue_name: string
  venue_slug: string
  venue_deleted: boolean
  email: string
  first_name: string
  last_name: string
  status: 'active' | 'invited' | 'disabled' | 'deleted'
  roles: string[]
  mfa_enabled: boolean
  email_verified: boolean
  must_change_password: boolean
  /** Only while a lock is in force. */
  locked_until?: string
  last_session_at?: string
  active_sessions: number
  created_at: string
  deleted_at?: string
}

export interface UserSummary {
  total: number
  active: number
  invited: number
  suspended: number
  locked: number
  mfa: number
  deleted: number
  roles: string[]
}

export interface ConsoleSession {
  id: string
  user_agent: string
  ip: string
  created_at: string
  expires_at: string
  revoked_at?: string
  active: boolean
  current?: boolean
}

// ─── Platform admins ────────────────────────────────────────────────────────
export interface PlatformAdminRow extends PlatformAdmin {
  last_session_at?: string
  active_sessions: number
}

// ─── Roles & permissions ────────────────────────────────────────────────────
export interface PermissionInfo {
  code: string
  description: string
  group: string
  /** Default roles that hold it. */
  roles: string[]
}

export interface RoleTemplate {
  id: string
  name: string
  description: string
  permissions: string[]
  /** Owner: always every permission. */
  locked: boolean
  venues: number
  /** Venues whose role no longer matches this template. */
  differs: number
  updated_at: string
}

export interface VenueRole {
  id: string
  name: string
  description: string
  is_system: boolean
  permissions: string[]
  members: number
}

export interface RoleUpdate {
  description: string
  permissions: string[]
}

// ─── Settings, venue types, features ────────────────────────────────────────
export interface PlatformSettings {
  brand_name: string
  brand_tagline: string
  brand_website: string
  support_email: string
  lockout_threshold: number
  lockout_minutes: number
  maintenance_message: string
}

export interface SettingsView {
  values: PlatformSettings
  defaults: PlatformSettings
  overridden: (keyof PlatformSettings)[]
}

export interface VenueTypeDef {
  key: string
  name: string
  icon: string
  active: boolean
  sort_order: number
  venues: number
}

export type VenueTypeInput = Pick<VenueTypeDef, 'name' | 'icon' | 'active' | 'sort_order'>

export interface FeatureUsage {
  feature: string
  entitled: number
  enabled: number
}

export interface DeletedVenue extends PlatformVenue {
  deleted_at: string
  purge_after: string
}
