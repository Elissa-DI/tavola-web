import { useEffect, useState } from 'react'

import { AppShellSkeleton } from '@/components/app-shell-skeleton'
import { getAccessToken, getRefreshToken } from '@/config/axios.config'
import { authService } from '@/features/auth/api/auth.service'
import { setPrincipal } from '@/features/auth/store/slices/auth.slice'
import { isPlatformPath, isPublicAuthPath, isPublicPath } from '@/lib/access-control'
import { useAppDispatch } from '@/store/store.hooks'

/** Venue pages wait for the real permissions; nothing else depends on them. */
function needsVenueSession(): boolean {
  const { pathname } = window.location
  return (
    !isPublicPath(pathname) &&
    !isPublicAuthPath(pathname) &&
    !isPlatformPath(pathname) &&
    !!(getAccessToken() ?? getRefreshToken())
  )
}

/**
 * Restores the session on load: syncs the authoritative principal from /auth/me
 * so guards and navigation reflect current permissions, not a stale copy. A
 * rejected session is handled by the axios layer.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch()
  const [restoring, setRestoring] = useState(needsVenueSession)

  useEffect(() => {
    if (!getAccessToken() && !getRefreshToken()) return
    let cancelled = false

    authService
      .me()
      .then((me) => {
        if (cancelled) return
        dispatch(
          setPrincipal({
            permissions: me.permissions ?? [],
            roles: me.roles ?? [],
            mustChangePassword: !!me.must_change_password,
          }),
        )
      })
      .catch(() => {
        /* offline or signed out: fall through to the route guards */
      })
      .finally(() => {
        if (!cancelled) setRestoring(false)
      })

    return () => {
      cancelled = true
    }
  }, [dispatch])

  return restoring ? <AppShellSkeleton /> : children
}
