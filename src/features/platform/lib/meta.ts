import {
  AlertTriangle,
  Ban,
  Bot,
  CalendarClock,
  CalendarDays,
  CircleCheck,
  CircleDashed,
  CirclePause,
  CircleX,
  ClipboardList,
  CreditCard,
  Gift,
  Hammer,
  Hourglass,
  Inbox,
  Lock,
  type LucideIcon,
  Mail,
  Puzzle,
  ScrollText,
  Server,
  ShoppingBag,
  Sparkles,
  Star,
  Table2,
  Trash2,
  Users,
} from 'lucide-react'

import type {
  BillingCycle,
  ProvisioningStatus,
  SubscriptionState,
  VenueStatus,
} from '@/features/platform/interfaces'

export interface BadgeMeta {
  label: string
  icon: LucideIcon
  badge: string
}

const TONE = {
  good: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
  info: 'bg-sky-500/15 text-sky-700 dark:text-sky-400',
  warn: 'bg-amber-500/15 text-amber-800 dark:text-amber-400',
  bad: 'bg-rose-500/15 text-rose-700 dark:text-rose-400',
  quiet: 'bg-muted text-muted-foreground',
}

export const VENUE_STATUS_META: Record<VenueStatus, BadgeMeta> = {
  active: { label: 'Active', icon: CircleCheck, badge: TONE.good },
  suspended: { label: 'Suspended', icon: CirclePause, badge: TONE.warn },
  closed: { label: 'Closed', icon: Ban, badge: TONE.quiet },
}

export const SUBSCRIPTION_STATE_META: Record<SubscriptionState, BadgeMeta> = {
  trialing: { label: 'Trialing', icon: Hourglass, badge: TONE.info },
  active: { label: 'Active', icon: CircleCheck, badge: TONE.good },
  past_due: { label: 'Past due', icon: AlertTriangle, badge: TONE.warn },
  canceled: { label: 'Canceled', icon: CircleX, badge: TONE.quiet },
}

export const PROVISIONING_META: Record<ProvisioningStatus, BadgeMeta> = {
  none: { label: 'Not requested', icon: CircleDashed, badge: TONE.quiet },
  requested: { label: 'Requested', icon: Inbox, badge: TONE.info },
  in_progress: { label: 'In progress', icon: Hammer, badge: TONE.warn },
  active: { label: 'Active', icon: CircleCheck, badge: TONE.good },
  failed: { label: 'Failed', icon: CircleX, badge: TONE.bad },
}

/** Accounts of venue users and of platform admins. */
export const ACCOUNT_STATUS_META: Record<
  'active' | 'invited' | 'disabled' | 'locked' | 'deleted',
  BadgeMeta
> = {
  active: { label: 'Active', icon: CircleCheck, badge: TONE.good },
  invited: { label: 'Invited', icon: Mail, badge: TONE.info },
  disabled: { label: 'Suspended', icon: CirclePause, badge: TONE.warn },
  locked: { label: 'Locked', icon: Lock, badge: TONE.bad },
  deleted: { label: 'Deleted', icon: Trash2, badge: TONE.quiet },
}

export const BILLING_CYCLE_LABEL: Record<BillingCycle, string> = {
  monthly: 'Monthly',
  annual: 'Annual',
}

const FEATURE_ICONS: Record<string, LucideIcon> = {
  menu: ScrollText,
  tables: Table2,
  orders: ClipboardList,
  invoices: CreditCard,
  reviews: Star,
  staff: Users,
  shifts: CalendarClock,
  loyalty: Sparkles,
  free_appetizer: Gift,
  remote_order: ShoppingBag,
  reservations: CalendarDays,
  ai_assistant: Bot,
  dedicated_instance: Server,
}

export const featureIcon = (key: string): LucideIcon => FEATURE_ICONS[key] ?? Puzzle

const CATEGORY_LABELS: Record<string, string> = {
  core: 'Core',
  engagement: 'Engagement',
  operations: 'Operations',
  ai: 'AI',
  infrastructure: 'Infrastructure',
}

export const categoryLabel = (category: string): string =>
  CATEGORY_LABELS[category] ?? humanize(category)

const QUOTA_LABELS: Record<string, string> = {
  stations: 'Stations',
  staff: 'Staff accounts',
  ai_messages_month: 'AI messages per month',
}

export const quotaLabel = (key: string): string => QUOTA_LABELS[key] ?? humanize(key)

/** The quota keys the backend seeds; packages may carry others. */
export const KNOWN_QUOTAS = Object.keys(QUOTA_LABELS)

function humanize(key: string): string {
  const words = key.replace(/_/g, ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

export const PACKAGE_META: Record<'active' | 'inactive' | 'default', BadgeMeta> = {
  active: { label: 'Active', icon: CircleCheck, badge: TONE.good },
  inactive: { label: 'Inactive', icon: CircleDashed, badge: TONE.quiet },
  default: { label: 'Default', icon: Star, badge: TONE.info },
}
