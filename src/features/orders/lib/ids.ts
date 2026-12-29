import { useRef } from 'react'

/** A random UUID. `crypto.randomUUID` is missing on plain-http addresses, which
 *  is how phones open a server on the venue's own network. */
export function newId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  const hex = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

/**
 * Returns the key to send with a request body: the same one while the body is
 * unchanged, so tapping "Place order" again after a timeout cannot order twice.
 */
export function useRetryKey(): (body: unknown) => string {
  const last = useRef<{ body: string; key: string }>()
  return (body) => {
    const text = JSON.stringify(body)
    if (last.current?.body !== text) last.current = { body: text, key: newId() }
    return last.current.key
  }
}
