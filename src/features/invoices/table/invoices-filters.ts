import { CalendarCheck, CalendarDays, CircleDot, Clock, Scale, Wallet } from 'lucide-react'

import type { SortOption, TableFilter } from '@/components/data-table'
import type { Invoice } from '@/features/invoices/interfaces'
import { METHOD_META } from '@/features/invoices/payment-methods'

export const balanceOf = (inv: Invoice) =>
  inv.status === 'open' || inv.status === 'draft'
    ? Math.max(inv.total_cents - inv.amount_paid_cents, 0)
    : 0

export const INVOICE_FILTERS: TableFilter<Invoice>[] = [
  {
    id: 'status',
    label: 'Status',
    type: 'select',
    icon: CircleDot,
    options: [
      { value: 'draft', label: 'Draft' },
      { value: 'open', label: 'Open' },
      { value: 'paid', label: 'Paid' },
      { value: 'refunded', label: 'Refunded' },
      { value: 'void', label: 'Void' },
    ],
    value: (i) => i.status,
  },
  {
    id: 'method',
    label: 'Payment method',
    type: 'select',
    icon: Wallet,
    options: Object.entries(METHOD_META).map(([value, m]) => ({
      value,
      label: m.label,
      icon: m.icon,
    })),
    value: (i) => i.payment_methods ?? [],
  },
  { id: 'total', label: 'Total', type: 'money', icon: Wallet, value: (i) => i.total_cents },
  { id: 'balance', label: 'Balance due', type: 'money', icon: Scale, value: balanceOf },
  {
    id: 'issued',
    label: 'Issued date',
    type: 'date',
    icon: CalendarDays,
    value: (i) => i.issued_at,
  },
  { id: 'time', label: 'Issued between', type: 'time', icon: Clock, value: (i) => i.issued_at },
  { id: 'paid', label: 'Paid date', type: 'date', icon: CalendarCheck, value: (i) => i.paid_at },
]

export const INVOICE_SORTS: SortOption<Invoice>[] = [
  { id: 'issued', label: 'Issued date', value: (i) => i.issued_at },
  { id: 'paid', label: 'Paid date', value: (i) => i.paid_at },
  { id: 'total', label: 'Total', value: (i) => i.total_cents },
  { id: 'balance', label: 'Balance due', value: balanceOf },
  { id: 'number', label: 'Number', value: (i) => i.number },
  { id: 'guest', label: 'Guest', value: (i) => i.guest_name },
]
