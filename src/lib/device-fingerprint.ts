/**
 * A stable, privacy-light device fingerprint sent as X-Device-Fingerprint on
 * login. The backend combines it with the client IP for captcha gating (see
 * tavola-backend AUTH.md). This is NOT a security control — just a coarse,
 * durable signal that survives reloads. We hash a few stable browser signals
 * and cache the result in localStorage.
 */
const STORAGE_KEY = 'tavola.device_fp'

async function sha256Hex(input: string): Promise<string> {
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  } catch {
    // Non-secure contexts have no SubtleCrypto — fall back to a simple hash.
    let h = 0
    for (let i = 0; i < input.length; i++) h = (Math.imul(31, h) + input.charCodeAt(i)) | 0
    return (h >>> 0).toString(16)
  }
}

export async function getDeviceFingerprint(): Promise<string> {
  try {
    const cached = localStorage.getItem(STORAGE_KEY)
    if (cached) return cached
  } catch {
    /* localStorage may be unavailable */
  }

  const signals = [
    navigator.userAgent,
    navigator.language,
    (navigator.languages || []).join(','),
    String(screen.width),
    String(screen.height),
    String(screen.colorDepth),
    String(new Date().getTimezoneOffset()),
    String(navigator.hardwareConcurrency ?? ''),
    String((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? ''),
  ].join('|')

  const fp = await sha256Hex(signals)
  try {
    localStorage.setItem(STORAGE_KEY, fp)
  } catch {
    /* ignore */
  }
  return fp
}
