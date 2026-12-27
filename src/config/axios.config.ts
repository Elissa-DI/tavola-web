import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios'
import { Cookies } from 'react-cookie'

import { env } from '@/config/env'
import { attachSessionRefresh, createRefresher } from '@/lib/session-refresh'
import { store } from '@/store/store'
import {
  clearAuth,
  expireSession,
  setTokens,
} from '@/features/auth/store/slices/auth.slice'

const cookies = new Cookies()
const COOKIE_OPTS = {
  path: '/',
  sameSite: 'lax',
  secure: window.location.protocol === 'https:',
} as const

/**
 * Two instances, deliberately:
 *  - `publicAPI`      → login/refresh/forgot/reset/public — never carries a
 *                       bearer token and never triggers the refresh dance.
 *  - `authorizedAPI`  → everything authenticated. Attaches the access token and
 *                       runs single-flight refresh on 401.
 * The platform console has its own authorized client (features/platform).
 */
export const publicAPI: AxiosInstance = axios.create({ baseURL: env.apiBaseUrl })
export const authorizedAPI: AxiosInstance = axios.create({ baseURL: env.apiBaseUrl })

export function getAccessToken(): string | undefined {
  return cookies.get('accessToken') ?? store.getState().auth.accessToken ?? undefined
}
export function getRefreshToken(): string | undefined {
  return cookies.get('refreshToken') ?? store.getState().auth.refreshToken ?? undefined
}

export function syncTokens(access: string, refresh?: string) {
  cookies.set('accessToken', access, COOKIE_OPTS)
  if (refresh) cookies.set('refreshToken', refresh, COOKIE_OPTS)
  store.dispatch(setTokens({ access, refresh }))
}

function removeTokenCookies() {
  cookies.remove('accessToken', COOKIE_OPTS)
  cookies.remove('refreshToken', COOKIE_OPTS)
}

/** Deliberate sign-out: forget the session without the "expired" prompt. */
export function clearSession() {
  removeTokenCookies()
  store.dispatch(clearAuth())
}

/** The server ended the session: forget it and prompt for a new sign-in. */
export function endExpiredSession() {
  removeTokenCookies()
  store.dispatch(expireSession())
}

/**
 * Rotate the token pair. Called automatically on a 401, and explicitly when the
 * claims baked into the current access token are known to be out of date (e.g.
 * after a forced password change). Pass the current token to force a rotation.
 */
export const refreshSession = createRefresher({
  lockName: 'tavola-venue-refresh',
  getAccessToken,
  getRefreshToken,
  exchange: async (refreshToken) => {
    const res = await publicAPI.post<{
      data: { access_token: string; refresh_token?: string }
    }>('/auth/refresh', { refresh_token: refreshToken })
    const { access_token, refresh_token } = res.data.data
    if (!access_token) throw new Error('refresh response missing access_token')
    return { access: access_token, refresh: refresh_token }
  },
  save: syncTokens,
})

authorizedAPI.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken()
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

attachSessionRefresh(authorizedAPI, {
  refresh: refreshSession,
  onSessionEnded: endExpiredSession,
})
