/** Format integer minor units as a currency string. */
export function formatCents(cents: number, currency = 'USD'): string {
  const value = (cents ?? 0) / 100
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currency || 'USD',
    }).format(value)
  } catch {
    // Unknown currency code → fall back to a plain number with the code.
    return `${value.toFixed(2)} ${currency}`.trim()
  }
}

/** Parse a major-unit string (e.g. "12.50") into integer cents. */
export function toCents(input: string | undefined): number {
  if (!input) return 0
  const n = Number(input)
  if (Number.isNaN(n) || n < 0) return 0
  return Math.round(n * 100)
}

/** Major-unit string for seeding a form field from cents. */
export function centsToInput(cents: number): string {
  if (!cents) return ''
  return (cents / 100).toFixed(2)
}

export function formatDateTime(iso?: string): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}
