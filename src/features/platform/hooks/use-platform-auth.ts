import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'

import { platformAuthService } from '@/features/platform/api/platform-auth.service'
import {
  clearPlatformSession,
  startPlatformSession,
} from '@/features/platform/api/platform-client'
import { queryKeys } from '@/lib/query-keys'
import { useAppSelector } from '@/store/store.hooks'

const PLATFORM_SCOPE = queryKeys.platform.features[0]

export const usePlatformAdmin = () => useAppSelector((s) => s.platform.admin)

/**
 * Drop the console's cached data, leaving the venue session's alone. Used by the
 * login page rather than on sign-out: by then no console screen is mounted, so
 * nothing refetches what was just removed.
 */
export function useForgetPlatformData() {
  const qc = useQueryClient()
  useEffect(() => {
    qc.removeQueries({ predicate: (query) => query.queryKey[0] === PLATFORM_SCOPE })
  }, [qc])
}

// None of these navigate: the admin route redirects when the session changes.

export function usePlatformLogin() {
  return useMutation({
    mutationFn: platformAuthService.login,
    onSuccess: startPlatformSession,
  })
}

export function usePlatformSignOut() {
  return useMutation({
    mutationFn: platformAuthService.logout,
    // Sign out locally even if the server can't be reached.
    onSettled: clearPlatformSession,
  })
}

export function useChangePlatformPassword() {
  return useMutation({
    mutationFn: platformAuthService.changePassword,
    // The server revoked every session, this one included.
    onSuccess: clearPlatformSession,
  })
}
