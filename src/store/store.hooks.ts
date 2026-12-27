import { useDispatch, useSelector, type TypedUseSelectorHook } from 'react-redux'
import type { AppDispatch, RootState } from '@/store/store'

export const useAppDispatch = () => useDispatch<AppDispatch>()
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector

// ─── Named session selectors (read-only convenience) ────────────────────────
export const useCurrentUser = () => useAppSelector((s) => s.auth.user)
export const useCurrentVenue = () => useAppSelector((s) => s.auth.venue)
export const usePermissions = () => useAppSelector((s) => s.auth.permissions)
export const useRoles = () => useAppSelector((s) => s.auth.roles)
export const useIsAuthenticated = () => useAppSelector((s) => !!s.auth.accessToken)
export const useMustChangePassword = () =>
  useAppSelector((s) => s.auth.mustChangePassword)
export const useSessionExpired = () => useAppSelector((s) => s.auth.sessionExpired)
