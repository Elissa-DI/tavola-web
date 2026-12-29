/** Mirrors internal/domain/audit.go in the Go backend. */
export const ACTOR_TYPES = ['user', 'platform', 'guest', 'anonymous'] as const
export type ActorType = (typeof ACTOR_TYPES)[number]

export interface AuditEntry {
  id: string
  venue_id?: string
  venue_name?: string
  actor_type: ActorType
  actor_user_id?: string
  actor_admin_id?: string
  actor_email: string
  action: string
  method: string
  path: string
  target_type: string
  target_id: string
  status: number
  request_id: string
  ip: string
  user_agent: string
  created_at: string
}

export interface AuditStats {
  total: number
  failed: number
  failed_sign_ins: number
  actors: number
}

export interface Page<T> {
  rows: T[]
  total: number
}

/** `platform` reads every venue; `venue` only the signed-in user's own. */
export type AuditSource = 'platform' | 'venue'

/** The server stops an export here. */
export const EXPORT_LIMIT = 50_000
