/** Format integer minor units as a localized currency string. */
export function formatCents(cents: number, currency = 'USD'): string {
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currency || 'USD',
    }).format((cents ?? 0) / 100)
  } catch {
    return `${((cents ?? 0) / 100).toFixed(2)} ${currency}`
  }
}

/** Convert a major-unit amount (e.g. 12.5) to integer cents, rounding safely. */
export function toCents(amount: number): number {
  return Math.round((amount ?? 0) * 100)
}

/** Convert integer cents back to a major-unit number for editing. */
export function fromCents(cents: number): number {
  return (cents ?? 0) / 100
}
