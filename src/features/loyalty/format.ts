/** Format integer minor units as a currency string. */
export function formatCents(cents: number, currency = 'USD'): string {
  const value = (cents ?? 0) / 100
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currency || 'USD',
    }).format(value)
  } catch {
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

export function formatDate(iso?: string | null): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString(undefined, { dateStyle: 'medium' })
}

const PROGRAM_LABELS: Record<string, string> = {
  points: 'Points',
  stamp: 'Stamp card',
  tier: 'Tiers',
  birthday: 'Birthday',
  welcome: 'Welcome',
  referral: 'Referral',
  happy_hour: 'Happy hour',
  occasion: 'Occasion',
}

export function programTypeLabel(type: string): string {
  return PROGRAM_LABELS[type] ?? type
}

const STAGE_META: Record<string, { label: string; accent: string }> = {
  prospect: { label: 'Prospect', accent: 'bg-muted text-muted-foreground' },
  first_time: { label: 'First time', accent: 'bg-sky-500/15 text-sky-700 dark:text-sky-400' },
  returning: { label: 'Returning', accent: 'bg-sky-500/15 text-sky-700 dark:text-sky-400' },
  regular: { label: 'Regular', accent: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400' },
  vip: { label: 'VIP', accent: 'bg-champagne text-champagne-foreground' },
  at_risk: { label: 'At risk', accent: 'bg-amber-500/15 text-amber-700 dark:text-amber-400' },
  churned: { label: 'Churned', accent: 'bg-destructive/15 text-destructive' },
}

export function stageMeta(stage: string): { label: string; accent: string } {
  return STAGE_META[stage] ?? { label: stage, accent: 'bg-muted text-muted-foreground' }
}
