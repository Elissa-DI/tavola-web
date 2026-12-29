import {
  BadgePercent,
  CalendarDays,
  CircleDot,
  Clock,
  Footprints,
  Gift,
  Mail,
  Sparkles,
  Wallet,
} from 'lucide-react'

import type { SortOption, TableFilter } from '@/components/data-table'
import { programTypeLabel, stageMeta } from '@/features/loyalty/format'
import type {
  Guest,
  GuestStage,
  LoyaltyProgram,
  ProgramType,
  Promotion,
} from '@/features/loyalty/interfaces'

const TYPES: ProgramType[] = [
  'points',
  'stamp',
  'tier',
  'birthday',
  'welcome',
  'referral',
  'happy_hour',
  'occasion',
]
const STAGES: GuestStage[] = [
  'prospect',
  'first_time',
  'returning',
  'regular',
  'vip',
  'at_risk',
  'churned',
]
const ACTIVE = [
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
]
const activeOf = (row: { active: boolean }) => (row.active ? 'active' : 'paused')

export const PROGRAM_FILTERS: TableFilter<LoyaltyProgram>[] = [
  {
    id: 'type',
    label: 'Type',
    type: 'select',
    icon: Sparkles,
    options: TYPES.map((value) => ({ value, label: programTypeLabel(value) })),
    value: (p) => p.type,
  },
  { id: 'status', label: 'Status', type: 'select', icon: CircleDot, options: ACTIVE, value: activeOf },
  { id: 'starts', label: 'Starts', type: 'date', icon: CalendarDays, value: (p) => p.starts_at },
  { id: 'ends', label: 'Ends', type: 'date', icon: CalendarDays, value: (p) => p.ends_at },
  { id: 'created', label: 'Created', type: 'date', icon: CalendarDays, value: (p) => p.created_at },
]
export const PROGRAM_SORTS: SortOption<LoyaltyProgram>[] = [
  { id: 'name', label: 'Name', value: (p) => p.name },
  { id: 'type', label: 'Type', value: (p) => programTypeLabel(p.type) },
  { id: 'created', label: 'Created', value: (p) => p.created_at },
  { id: 'ends', label: 'End date', value: (p) => p.ends_at },
]

export const PROMOTION_FILTERS: TableFilter<Promotion>[] = [
  { id: 'status', label: 'Status', type: 'select', icon: CircleDot, options: ACTIVE, value: activeOf },
  {
    id: 'kind',
    label: 'Discount',
    type: 'select',
    icon: BadgePercent,
    options: [
      { value: 'percent', label: 'Percent off' },
      { value: 'amount', label: 'Amount off' },
    ],
    value: (p) => p.kind,
  },
  {
    id: 'how',
    label: 'How it applies',
    type: 'select',
    icon: Sparkles,
    options: [
      { value: 'auto', label: 'On its own' },
      { value: 'code', label: 'With a code' },
    ],
    value: (p) => [...(p.auto_apply ? ['auto'] : []), ...(p.code ? ['code'] : [])],
  },
  {
    id: 'min',
    label: 'Minimum spend',
    type: 'money',
    icon: Wallet,
    value: (p) => p.min_spend_cents,
  },
  { id: 'used', label: 'Times used', type: 'number', icon: Gift, value: (p) => p.used_count },
  { id: 'starts', label: 'Starts', type: 'date', icon: CalendarDays, value: (p) => p.starts_at },
  { id: 'ends', label: 'Ends', type: 'date', icon: CalendarDays, value: (p) => p.ends_at },
  { id: 'created', label: 'Created', type: 'date', icon: CalendarDays, value: (p) => p.created_at },
]
export const PROMOTION_SORTS: SortOption<Promotion>[] = [
  { id: 'name', label: 'Name', value: (p) => p.name },
  { id: 'used', label: 'Times used', value: (p) => p.used_count },
  { id: 'min', label: 'Minimum spend', value: (p) => p.min_spend_cents },
  { id: 'created', label: 'Created', value: (p) => p.created_at },
  { id: 'ends', label: 'End date', value: (p) => p.ends_at },
]

export const GUEST_FILTERS: TableFilter<Guest>[] = [
  {
    id: 'stage',
    label: 'Stage',
    type: 'select',
    icon: Sparkles,
    options: STAGES.map((value) => ({ value, label: stageMeta(value).label })),
    value: (g) => g.stage,
  },
  {
    id: 'optin',
    label: 'Can be contacted by',
    type: 'select',
    icon: Mail,
    options: [
      { value: 'email', label: 'Email' },
      { value: 'sms', label: 'SMS' },
    ],
    value: (g) => [...(g.email_opt_in ? ['email'] : []), ...(g.sms_opt_in ? ['sms'] : [])],
  },
  { id: 'visits', label: 'Visits', type: 'number', icon: Footprints, value: (g) => g.visit_count },
  {
    id: 'spent',
    label: 'Total spent',
    type: 'money',
    icon: Wallet,
    value: (g) => g.total_spent_cents,
  },
  { id: 'points', label: 'Points', type: 'number', icon: Gift, value: (g) => g.points_balance },
  {
    id: 'last',
    label: 'Last visit',
    type: 'date',
    icon: CalendarDays,
    value: (g) => g.last_visit_at,
  },
  { id: 'time', label: 'Last visit time', type: 'time', icon: Clock, value: (g) => g.last_visit_at },
  { id: 'added', label: 'Added', type: 'date', icon: CalendarDays, value: (g) => g.created_at },
]
export const GUEST_SORTS: SortOption<Guest>[] = [
  { id: 'name', label: 'Name', value: (g) => g.name },
  { id: 'spent', label: 'Total spent', value: (g) => g.total_spent_cents },
  { id: 'visits', label: 'Visits', value: (g) => g.visit_count },
  { id: 'points', label: 'Points', value: (g) => g.points_balance },
  { id: 'last', label: 'Last visit', value: (g) => g.last_visit_at },
  { id: 'added', label: 'Added', value: (g) => g.created_at },
]
