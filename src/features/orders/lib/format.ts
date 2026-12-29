import type { OrderType } from '../interfaces'

/** Format integer minor units as a localized currency string. */
export function formatCents(cents: number, currency = 'USD'): string {
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currency || 'USD',
    }).format((cents ?? 0) / 100)
  } catch {
    return `${((cents ?? 0) / 100).toFixed(2)} ${currency}`.trim()
  }
}

/** Short, human order code derived from the order id (no backend number). */
export function orderCode(id: string): string {
  return `#${id.slice(0, 8).toUpperCase()}`
}

export function formatTime(iso?: string | null): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

/** Relative-ish short clock time for dense boards. */
export function formatClock(iso?: string | null): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
}

/** True when the ISO timestamp falls on today's local date. */
export function isToday(iso?: string | null): boolean {
  if (!iso) return false
  const d = new Date(iso)
  const now = new Date()
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  )
}

/** "4" or "T4" reads as "Table 4"; a named space ("Patio") stands alone. */
export function tableTitle(label: string): string {
  const name = label.trim()
  return /\p{L}{3,}/u.test(name) ? name : `Table ${name}`
}

/** Where an order goes: "Table 4", "Patio", "Takeaway for Sam". */
export function placeOf(order: {
  table_label?: string
  type: OrderType
  guest_name?: string
}): string {
  if (order.table_label) return tableTitle(order.table_label)
  const kind = order.type === 'remote' ? 'Coming later' : 'Takeaway'
  return order.guest_name ? `${kind} for ${order.guest_name}` : kind
}

/** Whole minutes between an ISO time and now, never negative. */
export function minutesSince(iso: string, now: number): number {
  return Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60_000))
}

export function formatMinutes(minutes: number): string {
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  return hours < 24 ? `${hours} h ${minutes % 60} min` : `${Math.floor(hours / 24)} d`
}
