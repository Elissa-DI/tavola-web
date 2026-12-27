import { jwtDecode } from 'jwt-decode'

/**
 * Tavola access-token claims (see tavola-backend AUTH.md §Token model).
 * The client NEVER trusts these for authorization — the server enforces. We
 * decode only to read expiry and, as a hint before /auth/me resolves, perms.
 */
export interface TavolaJwtClaims {
  sub?: string
  uid?: string
  vid?: string
  roles?: string[]
  perms?: string[]
  sid?: string
  /** Platform super-admin token. */
  plat?: boolean
  /** Holds a temporary password that must be changed. */
  chg?: boolean
  exp?: number
  iat?: number
}

export function decodeJwt(token: string | undefined | null): TavolaJwtClaims | null {
  if (!token) return null
  try {
    return jwtDecode<TavolaJwtClaims>(token)
  } catch {
    return null
  }
}

/** True when the token is present and past its exp claim. */
export function isTokenExpired(token: string | undefined | null): boolean {
  const claims = decodeJwt(token)
  if (!claims?.exp) return false
  return claims.exp * 1000 <= Date.now()
}
