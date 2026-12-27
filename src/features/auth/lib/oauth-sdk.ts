import { env } from '@/config/env'

/**
 * Loads the official Google / Apple browser SDKs on demand and obtains the ID
 * token the backend verifies. Nothing is requested from either provider unless
 * its client id is configured and the button is on screen.
 */
interface GoogleIdApi {
  initialize(options: {
    client_id: string
    callback: (response: { credential: string }) => void
  }): void
  renderButton(
    parent: HTMLElement,
    options: { theme: 'outline'; size: 'large'; text: 'continue_with'; width: number },
  ): void
}

interface AppleAuthApi {
  init(options: {
    clientId: string
    scope: string
    redirectURI: string
    usePopup: boolean
  }): void
  signIn(): Promise<{ authorization: { id_token: string } }>
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdApi } }
    AppleID?: { auth: AppleAuthApi }
  }
}

const GOOGLE_SDK = 'https://accounts.google.com/gsi/client'
const APPLE_SDK =
  'https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js'

const scripts = new Map<string, Promise<void>>()

function loadScript(src: string): Promise<void> {
  let pending = scripts.get(src)
  if (!pending) {
    pending = new Promise<void>((resolve, reject) => {
      const el = document.createElement('script')
      el.src = src
      el.async = true
      el.onload = () => resolve()
      el.onerror = () => {
        el.remove()
        scripts.delete(src) // allow a retry
        reject(new Error('Could not reach the sign-in provider'))
      }
      document.head.append(el)
    })
    scripts.set(src, pending)
  }
  return pending
}

/** Renders Google's own button; Google only issues ID tokens through it. */
export async function renderGoogleButton(
  parent: HTMLElement,
  onToken: (idToken: string) => void,
): Promise<void> {
  await loadScript(GOOGLE_SDK)
  const api = window.google?.accounts.id
  if (!api) throw new Error('Google sign-in is unavailable')
  api.initialize({
    client_id: env.googleClientId,
    callback: ({ credential }) => onToken(credential),
  })
  parent.replaceChildren()
  api.renderButton(parent, {
    theme: 'outline',
    size: 'large',
    text: 'continue_with',
    width: Math.min(400, Math.max(200, parent.clientWidth)),
  })
}

/** Opens Apple's popup. Resolves to null when the user closes it. */
export async function requestAppleIdToken(): Promise<string | null> {
  await loadScript(APPLE_SDK)
  const api = window.AppleID?.auth
  if (!api) throw new Error('Apple sign-in is unavailable')
  api.init({
    clientId: env.appleClientId,
    scope: 'name email',
    redirectURI: `${window.location.origin}/sign-in`,
    usePopup: true,
  })
  try {
    return (await api.signIn()).authorization.id_token
  } catch (err) {
    const code = (err as { error?: string } | null)?.error
    if (code === 'popup_closed_by_user' || code === 'user_cancelled_authorize') return null
    throw new Error('Apple sign-in failed')
  }
}
