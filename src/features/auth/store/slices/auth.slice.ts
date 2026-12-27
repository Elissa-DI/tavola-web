import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { AuthUser, Venue } from '@/features/auth/interfaces'

export interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  user: AuthUser | null
  venue: Venue | null
  /** Granular permission slugs (e.g. "menu.view"), authoritative from /auth/me. */
  permissions: string[]
  /** Role names/slugs from /auth/me (coarse, for display/derivation). */
  roles: string[]
  mustChangePassword: boolean
  /** Set when a refresh finally fails — shows the re-auth modal over the app. */
  sessionExpired: boolean
}

const initialState: AuthState = {
  accessToken: null,
  refreshToken: null,
  user: null,
  venue: null,
  permissions: [],
  roles: [],
  mustChangePassword: false,
  sessionExpired: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setTokens(
      state,
      action: PayloadAction<{ access: string; refresh?: string }>,
    ) {
      state.accessToken = action.payload.access
      if (action.payload.refresh) state.refreshToken = action.payload.refresh
      state.sessionExpired = false
    },
    /** Stores the profile + venue returned by login (names, email, flags). */
    setSession(
      state,
      action: PayloadAction<{ user?: AuthUser | null; venue?: Venue | null }>,
    ) {
      if (action.payload.user !== undefined) state.user = action.payload.user
      if (action.payload.venue !== undefined) state.venue = action.payload.venue
    },
    /** Stores the authoritative principal from /auth/me. */
    setPrincipal(
      state,
      action: PayloadAction<{
        permissions: string[]
        roles: string[]
        mustChangePassword: boolean
      }>,
    ) {
      state.permissions = action.payload.permissions
      state.roles = action.payload.roles
      state.mustChangePassword = action.payload.mustChangePassword
    },
    setMustChangePassword(state, action: PayloadAction<boolean>) {
      state.mustChangePassword = action.payload
    },
    setSessionExpired(state, action: PayloadAction<boolean>) {
      state.sessionExpired = action.payload
    },
    clearAuth() {
      return { ...initialState }
    },
    /** Like clearAuth, but raises the re-auth modal. */
    expireSession() {
      return { ...initialState, sessionExpired: true }
    },
  },
})

export const {
  setTokens,
  setSession,
  setPrincipal,
  setMustChangePassword,
  setSessionExpired,
  clearAuth,
  expireSession,
} = authSlice.actions

export default authSlice.reducer
