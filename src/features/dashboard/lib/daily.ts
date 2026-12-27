import type { Invoice } from '@/features/invoices/interfaces'

export interface DayTotal {
  /** Local calendar day, YYYY-MM-DD. */
  key: string
  date: Date
  cents: number
  count: number
}

const dayKey = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Money kept per local day over the last `days` days, by the day it was paid. */
export function dailyTotals(invoices: Invoice[], days: number, now = new Date()): DayTotal[] {
  const totals = Array.from({ length: days }, (_, i): DayTotal => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1 - i))
    return { key: dayKey(date), date, cents: 0, count: 0 }
  })
  const byKey = new Map(totals.map((t) => [t.key, t]))
  for (const inv of invoices) {
    if (!inv.paid_at || inv.amount_paid_cents <= 0) continue
    const day = byKey.get(dayKey(new Date(inv.paid_at)))
    if (!day) continue
    day.cents += inv.amount_paid_cents
    day.count += 1
  }
  return totals
}
