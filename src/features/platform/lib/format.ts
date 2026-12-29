/** Package prices carry no currency in the API; the catalog is priced in USD. */
const money = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' })

export function formatMoney(cents: number): string {
  return money.format(cents / 100)
}

/** "49.00" → 4900. The form schema has already validated the string. */
export function toCents(amount: string): number {
  return Math.round(Number(amount) * 100)
}

/** 4900 → "49.00", for seeding a form field. */
export function centsToAmount(cents: number): string {
  return (cents / 100).toFixed(2)
}

export function formatDate(iso?: string | null): string {
  if (!iso) return '—'
  const date = new Date(iso)
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleDateString(undefined, { dateStyle: 'medium' })
}

export function formatDateTime(iso?: string | null): string {
  if (!iso) return '—'
  const date = new Date(iso)
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

export function plural(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`
}
