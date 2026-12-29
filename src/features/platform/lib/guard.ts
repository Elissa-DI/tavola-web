import type { PlatformState } from '@/features/platform/store/platform.slice'
import { normalizePath } from '@/lib/access-control'

/**
 * Where a console path must send the visitor, or null to let them through. The
 * admin route applies it before every navigation and again whenever the session
 * changes, so signing in, signing out and expiry all redirect the same way.
 */
export function platformRedirect(pathname: string, session: PlatformState) {
  const path = normalizePath(pathname)
  // A link from an invitation works whoever is signed in on this browser.
  if (path === '/admin/set-password') return null
  // An expired access token is fine while a refresh token can replace it.
  const signedIn = !!session.accessToken || !!session.refreshToken

  if (!signedIn) return path === '/admin/login' ? null : '/admin/login'
  if (session.mustChangePassword) {
    return path === '/admin/change-password' ? null : '/admin/change-password'
  }
  return path === '/admin/login' ? '/admin' : null
}
