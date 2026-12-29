import type { ColumnDef } from '@tanstack/react-table'
import {
  CalendarDays,
  CircleCheck,
  CircleDot,
  CircleX,
  Clock,
  CreditCard,
  Hourglass,
  type LucideIcon,
  ReceiptText,
  Smartphone,
  Wallet,
} from 'lucide-react'

import { DataTable, type SortOption, type TableFilter } from '@/components/data-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { longDate, money } from '@/features/subscription/format'
import { useSubscriptionPayments } from '@/features/subscription/hooks/use-subscription'
import type {
  SubscriptionPayment,
  SubscriptionPaymentStatus,
} from '@/features/subscription/interfaces'
import { getApiErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/utils'

const STATUS: Record<
  SubscriptionPaymentStatus,
  { label: string; icon: LucideIcon; className: string }
> = {
  succeeded: { label: 'Paid', icon: CircleCheck, className: 'bg-primary/10 text-primary' },
  pending: { label: 'Not finished', icon: CircleDot, className: 'bg-muted text-muted-foreground' },
  processing: {
    label: 'Processing',
    icon: Hourglass,
    className: 'bg-accent text-accent-foreground',
  },
  failed: { label: 'Declined', icon: CircleX, className: 'bg-destructive/10 text-destructive' },
  expired: { label: 'Expired', icon: Clock, className: 'bg-muted text-muted-foreground' },
}
const METHOD: Record<string, string> = { mobile_money: 'Mobile money', card: 'Card' }

const COLUMNS: ColumnDef<SubscriptionPayment>[] = [
  {
    id: 'plan',
    header: 'Plan',
    accessorFn: (p) => p.package_name,
    cell: ({ row: { original: p } }) => (
      <div>
        <div className="font-medium">{p.package_name}</div>
        <div className="text-xs capitalize text-muted-foreground">
          {p.billing_cycle} {p.kind === 'new' ? 'plan' : p.kind}
        </div>
      </div>
    ),
  },
  {
    id: 'date',
    header: 'Date',
    accessorFn: (p) => p.paid_at ?? p.created_at,
    cell: ({ row: { original: p } }) => (
      <span className="whitespace-nowrap">{longDate(p.paid_at ?? p.created_at)}</span>
    ),
  },
  {
    id: 'covers',
    header: 'Covers',
    cell: ({ row: { original: p } }) => (
      <span className="whitespace-nowrap text-muted-foreground">
        {p.status === 'succeeded'
          ? `${longDate(p.period_start)} to ${longDate(p.period_end)}`
          : (p.error ?? '—')}
      </span>
    ),
  },
  {
    id: 'method',
    header: 'Paid with',
    cell: ({ row: { original: p } }) => (p.method ? (METHOD[p.method] ?? p.method) : '—'),
  },
  {
    id: 'status',
    header: 'Status',
    cell: ({ row: { original: p } }) => {
      const s = STATUS[p.status]
      return (
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="outline" className={cn('gap-1 border-transparent', s.className)}>
            <s.icon className="h-3 w-3" /> {s.label}
          </Badge>
          {p.is_test && <Badge variant="outline">Test</Badge>}
        </div>
      )
    },
  },
  {
    id: 'amount',
    header: () => <div className="text-right">Amount</div>,
    cell: ({ row: { original: p } }) => (
      <div className="text-right font-medium tabular-nums">
        {money(p.amount_cents, p.currency)}
      </div>
    ),
  },
]

const FILTERS: TableFilter<SubscriptionPayment>[] = [
  {
    id: 'status',
    label: 'Status',
    type: 'select',
    icon: CircleDot,
    options: Object.entries(STATUS).map(([value, s]) => ({ value, label: s.label, icon: s.icon })),
    value: (p) => p.status,
  },
  {
    id: 'method',
    label: 'Paid with',
    type: 'select',
    icon: Wallet,
    options: [
      { value: 'mobile_money', label: 'Mobile money', icon: Smartphone },
      { value: 'card', label: 'Card', icon: CreditCard },
    ],
    value: (p) => p.method,
  },
  {
    id: 'cycle',
    label: 'Billing',
    type: 'select',
    icon: CalendarDays,
    options: [
      { value: 'monthly', label: 'Monthly' },
      { value: 'annual', label: 'Annual' },
    ],
    value: (p) => p.billing_cycle,
  },
  { id: 'amount', label: 'Amount', type: 'money', icon: Wallet, value: (p) => p.amount_cents },
  {
    id: 'date',
    label: 'Date',
    type: 'date',
    icon: CalendarDays,
    value: (p) => p.paid_at ?? p.created_at,
  },
  {
    id: 'time',
    label: 'Time of day',
    type: 'time',
    icon: Clock,
    value: (p) => p.paid_at ?? p.created_at,
  },
]
const SORTS: SortOption<SubscriptionPayment>[] = [
  { id: 'date', label: 'Date', value: (p) => p.paid_at ?? p.created_at },
  { id: 'amount', label: 'Amount', value: (p) => p.amount_cents },
  { id: 'plan', label: 'Plan', value: (p) => p.package_name },
]

export function PaymentHistory() {
  const { data, isLoading, isError, error, refetch } = useSubscriptionPayments(true)
  return (
    <section aria-labelledby="history-title" className="space-y-4">
      <h2 id="history-title" className="text-xl font-semibold">
        Payment history
      </h2>
      {isError ? (
        <div className="flex flex-wrap items-center gap-3 text-sm text-destructive">
          {getApiErrorMessage(error, 'Could not load your payments')}
          <Button variant="outline" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <DataTable
          columns={COLUMNS}
          data={data ?? []}
          loading={isLoading}
          searchColumn="plan"
          searchPlaceholder="Search by plan…"
          filters={FILTERS}
          sorts={SORTS}
          emptyState={
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <span className="rounded-full bg-primary/10 p-4 text-primary">
                <ReceiptText className="h-7 w-7" />
              </span>
              <p className="text-sm text-muted-foreground">Payments for your plan appear here.</p>
            </div>
          }
        />
      )}
    </section>
  )
}
