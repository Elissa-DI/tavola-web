/**
 * Typed access to Vite env vars. Only VITE_-prefixed vars are exposed to the
 * browser bundle — never put secrets here.
 */
export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  appName: import.meta.env.VITE_APP_NAME ?? 'Tavola',
  /** Public contact address. Empty → the contact page hides email options. */
  supportEmail: import.meta.env.VITE_SUPPORT_EMAIL ?? '',
  googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '',
  appleClientId: import.meta.env.VITE_APPLE_CLIENT_ID ?? '',
} as const

export const hasGoogleOAuth = () => env.googleClientId.length > 0
export const hasAppleOAuth = () => env.appleClientId.length > 0
