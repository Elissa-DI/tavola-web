import { env } from '@/config/env'
import { isTokenExpired } from '@/lib/jwt'
import { SessionEndedError } from '@/lib/session-refresh'

/**
 * Realtime client — one WebSocket to the backend notification stream.
 * Contract (see tavola-backend internal/handler/ws_handler.go):
 *   GET {apiBaseUrl}/ws?token=<access_token>
 *   Server → client JSON frames: { type: string, data?: unknown }
 *   Close code 4401: the token expired or the session was revoked.
 * Keepalive is protocol-level ping/pong, which the browser answers itself.
 */
export interface RealtimeMessage<T = unknown> {
  type: string
  data?: T
}

export interface RealtimeHandlers {
  onMessage: (msg: RealtimeMessage) => void
  /** The stream is live (again): anything sent while offline was missed. */
  onOpen: () => void
}

const CLOSE_UNAUTHORIZED = 4401
const MAX_BACKOFF_MS = 30_000

function wsUrl(token: string): string {
  // A relative base (dev proxy) resolves against the current origin.
  const url = new URL(`${env.apiBaseUrl.replace(/\/$/, '')}/ws`, window.location.origin)
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
  url.searchParams.set('token', token)
  return url.toString()
}

/**
 * Opens the stream and keeps it open until the returned function is called.
 * `getToken` is read on every attempt, so a rotated token is picked up;
 * `refreshToken` replaces one the server no longer accepts.
 */
export function openRealtime(
  {
    getToken,
    refreshToken,
  }: {
    getToken: () => string | undefined
    refreshToken: (stale?: string) => Promise<string>
  },
  handlers: RealtimeHandlers,
): () => void {
  let socket: WebSocket | null = null
  let timer: ReturnType<typeof setTimeout> | undefined
  let attempts = 0
  let stopped = false
  let rejectedToken: string | undefined

  const retryLater = () => {
    if (stopped) return
    // Jitter, so a backend restart isn't followed by every client at once.
    const delay = Math.min(1000 * 2 ** attempts, MAX_BACKOFF_MS) * (0.5 + Math.random() / 2)
    attempts += 1
    timer = setTimeout(() => void connect(), delay)
  }

  const connect = async () => {
    let token = getToken()
    if (!token || token === rejectedToken || isTokenExpired(token)) {
      try {
        token = await refreshToken(token)
      } catch (err) {
        // The API client reports an ended session; there is nothing to retry.
        if (!(err instanceof SessionEndedError)) retryLater()
        return
      }
    }
    if (stopped) return

    const ws = new WebSocket(wsUrl(token))
    socket = ws
    ws.onopen = () => {
      attempts = 0
      handlers.onOpen()
    }
    ws.onmessage = (event) => {
      let msg: RealtimeMessage
      try {
        msg = JSON.parse(String(event.data)) as RealtimeMessage
      } catch {
        return
      }
      handlers.onMessage(msg)
    }
    ws.onclose = (event) => {
      if (event.code === CLOSE_UNAUTHORIZED) rejectedToken = token
      retryLater()
    }
  }

  void connect()

  return () => {
    stopped = true
    clearTimeout(timer)
    if (socket) {
      socket.onopen = socket.onmessage = socket.onclose = null
      socket.close()
    }
  }
}
