const BROWSERS: [RegExp, string][] = [
  [/Edg\//, 'Edge'],
  [/OPR\//, 'Opera'],
  [/Firefox\//, 'Firefox'],
  [/Chrome\//, 'Chrome'],
  [/Safari\//, 'Safari'],
]
const SYSTEMS: [RegExp, string][] = [
  [/iPhone|iPad/, 'iOS'],
  [/Android/, 'Android'],
  [/Windows/, 'Windows'],
  [/Mac OS X/, 'macOS'],
  [/Linux/, 'Linux'],
]

/** "Chrome on Windows"; falls back to the raw user agent. */
export function deviceName(userAgent?: string): string {
  if (!userAgent) return 'Unknown device'
  const match = (list: [RegExp, string][]) => list.find(([re]) => re.test(userAgent))?.[1]
  return [match(BROWSERS), match(SYSTEMS)].filter(Boolean).join(' on ') || userAgent
}

export const isMobileDevice = (userAgent?: string): boolean =>
  /Mobile|Android|iPhone|iPad/.test(userAgent ?? '')
