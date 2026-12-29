/**
 * Auth contracts — mirrored exactly from the Go backend (see tavola-backend
 * internal/service/auth_service.go and internal/handler/auth_handler.go).
 * All request/response bodies are snake_case because that is what the API uses.
 */

// ─── Shared envelope ────────────────────────────────────────────────────────
export interface ApiEnvelope<T> {
  success: boolean
  message?: string
  data?: T
  error?: unknown
}

export interface Pagination {
  total: number
  page: number
  per_page: number
  pages: number
}

export interface PaginatedEnvelope<T> {
  success: boolean
  data: T
  pagination: Pagination
}

// ─── Domain objects ─────────────────────────────────────────────────────────
export type UserStatus = 'active' | 'inactive' | 'suspended' | string

export interface AuthUser {
  id: string
  venue_id: string
  email: string
  first_name: string
  last_name: string
  status: UserStatus
  must_change_password: boolean
  mfa_enabled: boolean
  email_verified: boolean
}

export type VenueType = 'restaurant' | 'bar' | 'cafe' | 'hybrid' | string
export type VenueStatus = 'active' | 'suspended' | string

export interface Venue {
  id: string
  venue_id?: string
  name: string
  slug: string
  type: VenueType
  deployment?: string
  status: VenueStatus
  modules?: Record<string, boolean>
}

// ─── Login / token exchange ─────────────────────────────────────────────────
export interface LoginRequest {
  venue_slug: string
  email: string
  password: string
  captcha_token?: string
}

export interface MFAVerifyRequest {
  mfa_token: string
  code: string
}

/** Result of POST /auth/login and /auth/mfa/verify (inside the data envelope). */
export interface AuthResult {
  access_token?: string
  refresh_token?: string
  expires_in?: number
  must_change_password?: boolean
  mfa_required?: boolean
  mfa_token?: string
  user?: AuthUser
  venue?: Venue
}

export interface RefreshRequest {
  refresh_token: string
}

/** Authoritative principal from GET /auth/me. */
export interface Principal {
  user_id: string
  venue_id: string
  roles: string[] | null
  permissions: string[]
  must_change_password: boolean
}

// ─── Password lifecycle ─────────────────────────────────────────────────────
export interface ForgotPasswordRequest {
  venue_slug: string
  email: string
}

export interface ResetPasswordRequest {
  token: string
  new_password: string
}

export interface ChangePasswordRequest {
  current_password: string
  new_password: string
}

// ─── OAuth ──────────────────────────────────────────────────────────────────
export type OAuthProvider = 'google' | 'apple'

export interface OAuthSignInRequest {
  venue_slug: string
  provider: OAuthProvider
  id_token: string
}

export interface LinkIdentityRequest {
  provider: OAuthProvider
  id_token: string
}

export interface LinkedIdentity {
  id: string
  provider: OAuthProvider
  email: string
  created_at: string
}

// ─── MFA enrollment ─────────────────────────────────────────────────────────
export interface MFAStatus {
  enabled: boolean
  recovery_remaining: number
}

export interface MFASetupResult {
  secret: string
  otpauth_url: string
}

export interface MFAConfirmResult {
  recovery_codes: string[]
}

// ─── Own account ────────────────────────────────────────────────────────────
/** GET /account/profile. */
export interface AccountProfile {
  user: AuthUser
  venue: Venue
  roles: string[] | null
  member_since: string
  /** False for people who have only ever signed in with Google or Apple. */
  has_password: boolean
  /** A new address waiting for its owner to open the confirmation link. */
  pending_email?: string
  identities: LinkedIdentity[] | null
  is_last_owner: boolean
}

export interface UpdateProfileRequest {
  first_name: string
  last_name: string
}

export interface ChangeEmailRequest {
  new_email: string
  password: string
}

export interface DeleteAccountRequest {
  password: string
  /** Authenticator or recovery code; required when two-factor is on. */
  code?: string
}

/** POST /auth/verify-email. `email` is set when a changed address was confirmed. */
export interface VerifyEmailResult {
  message?: string
  email?: string
}

// ─── Sessions ───────────────────────────────────────────────────────────────
export interface SessionInfo {
  id: string
  current: boolean
  /** False once revoked or expired; the API returns those too. */
  active: boolean
  user_agent?: string
  ip?: string
  created_at: string
  expires_at: string
}
