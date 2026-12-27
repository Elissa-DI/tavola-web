import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import type { PlatformAdmin } from '@/features/platform/interfaces'

/**
 * The console's session. Deliberately separate from the venue `auth` slice: the
 * same browser may hold both sessions, and neither may affect the other.
 */
export interface PlatformState {
  accessToken: string | null
  refreshToken: string | null
  admin: PlatformAdmin | null
  mustChangePassword: boolean
  /** Set when the server ended the session, so the login page can say why. */
  sessionExpired: boolean
}

const initialState: PlatformState = {
  accessToken: null,
  refreshToken: null,
  admin: null,
  mustChangePassword: false,
  sessionExpired: false,
}

const platformSlice = createSlice({
  name: 'platform',
  initialState,
  reducers: {
    setPlatformTokens(state, action: PayloadAction<{ access: string; refresh?: string }>) {
      state.accessToken = action.payload.access
      if (action.payload.refresh) state.refreshToken = action.payload.refresh
      state.sessionExpired = false
    },
    setPlatformProfile(
      state,
      action: PayloadAction<{ admin: PlatformAdmin | null; mustChangePassword: boolean }>,
    ) {
      state.admin = action.payload.admin
      state.mustChangePassword = action.payload.mustChangePassword
    },
    requirePlatformPasswordChange(state) {
      state.mustChangePassword = true
    },
    clearPlatformAuth() {
      return { ...initialState }
    },
    expirePlatformAuth() {
      return { ...initialState, sessionExpired: true }
    },
  },
})

export const {
  setPlatformTokens,
  setPlatformProfile,
  requirePlatformPasswordChange,
  clearPlatformAuth,
  expirePlatformAuth,
} = platformSlice.actions

export default platformSlice.reducer
