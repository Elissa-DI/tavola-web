import axios, { type AxiosInstance } from 'axios'
import { Cookies } from 'react-cookie'

import { publicAPI } from '@/config/axios.config'
import { env } from '@/config/env'
import type { ApiEnvelope } from '@/features/auth/interfaces'
import type { PlatformAuthResult } from '@/features/platform/interfaces'
import {
  clearPlatformAuth,
  expirePlatformAuth,
  requirePlatformPasswordChange,
  setPlatformProfile,
  setPlatformTokens,
} from '@/features/platform/store/platform.slice'
import { getApiErrorMessage, statusOf } from '@/lib/api-error'
import { attachSessionRefresh, createRefresher } from '@/lib/session-refresh'
import { store } from '@/store/store'

const cookies = new Cookies()
const ACCESS_COOKIE = 'platformAccessToken'
const REFRESH_COOKIE = 'platformRefreshToken'
/** Scoped to the console, so the browser never attaches them to API calls. */
const COOKIE_OPTS = {
  path: '/admin',
  sameSite: 'strict',
  secure: window.location.protocol === 'https:',
} as const

/**
 * Authorized client for the platform plane. The base URL ends in /platform, so
 * a platform token cannot reach a venue route.
 */
export const platformAPI: AxiosInstance = axios.create({
  baseURL: `${env.apiBaseUrl}/platform`,
})

function getAccessToken(): string | undefined {
  return cookies.get(ACCESS_COOKIE) ?? store.getState().platform.accessToken ?? undefined
}

function getRefreshToken(): string | undefined {
  return cookies.get(REFRESH_COOKIE) ?? store.getState().platform.refreshToken ?? undefined
}

function saveTokens(access: string, refresh?: string) {
  cookies.set(ACCESS_COOKIE, access, COOKIE_OPTS)
  if (refresh) cookies.set(REFRESH_COOKIE, refresh, COOKIE_OPTS)
  store.dispatch(setPlatformTokens({ access, refresh }))
}

function removeTokenCookies() {
  cookies.remove(ACCESS_COOKIE, COOKIE_OPTS)
  cookies.remove(REFRESH_COOKIE, COOKIE_OPTS)
}

/** Store everything a login or refresh returns. */
export function startPlatformSession(result: PlatformAuthResult) {
  // Profile first: the route guard reacts to the tokens and must already know
  // whether a password change is due.
  store.dispatch(
    setPlatformProfile({
      admin: result.admin ?? null,
      mustChangePassword: !!result.must_change_password,
    }),
  )
  saveTokens(result.access_token, result.refresh_token)
}

/** Deliberate sign-out. */
export function clearPlatformSession() {
  removeTokenCookies()
  store.dispatch(clearPlatformAuth())
}

/** The server ended the session. */
function endExpiredPlatformSession() {
  removeTokenCookies()
  // A request still in flight at sign-out also ends up here; that isn't expiry.
  if (store.getState().platform.accessToken) store.dispatch(expirePlatformAuth())
}

const refreshPlatformSession = createRefresher({
  lockName: 'tavola-platform-refresh',
  getAccessToken,
  getRefreshToken,
  exchange: async (refreshToken) => {
    const res = await publicAPI.post<ApiEnvelope<PlatformAuthResult>>(
      '/platform/auth/refresh',
      { refresh_token: refreshToken },
    )
    const result = res.data.data
    if (!result?.access_token) throw new Error('refresh response missing access_token')
    store.dispatch(
      setPlatformProfile({
        admin: result.admin ?? null,
        mustChangePassword: !!result.must_change_password,
      }),
    )
    return { access: result.access_token, refresh: result.refresh_token }
  },
  save: saveTokens,
})

platformAPI.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

attachSessionRefresh(platformAPI, {
  refresh: refreshPlatformSession,
  onSessionEnded: endExpiredPlatformSession,
})

// The server blocks everything until a temporary password is changed. Record
// that when a call reveals it, so the guard sends the admin to the right page.
platformAPI.interceptors.response.use(undefined, (error: unknown) => {
  if (
    statusOf(error) === 403 &&
    /password change required/i.test(getApiErrorMessage(error, ''))
  ) {
    store.dispatch(requirePlatformPasswordChange())
  }
  return Promise.reject(error)
})
