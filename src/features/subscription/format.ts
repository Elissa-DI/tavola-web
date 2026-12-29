import type { BillingCycle } from '@/features/subscription/interfaces'

export function money(cents: number, currency: string): string {
  const whole = cents % 100 === 0
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(cents / 100)
  } catch {
    return `${(cents / 100).toFixed(2)} ${currency}`
  }
}

export function longDate(iso?: string): string {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString(undefined, { dateStyle: 'long' })
}

export const CYCLE_LABEL: Record<BillingCycle, string> = {
  monthly: 'Monthly',
  annual: 'Annual',
}

const QUOTA_LABELS: Record<string, string> = {
  staff: 'staff members',
  ai_messages_month: 'AI messages a month',
}

export const quotaLabel = (key: string) =>
  QUOTA_LABELS[key] ?? key.replace(/^max_/, '').replace(/_/g, ' ')
