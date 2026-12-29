import {
  CircleDashed,
  CircleX,
  Undo2,
} from 'lucide-react'

import { formatCents, formatDateTime } from '@/features/invoices/format'
import type { Payment } from '@/features/invoices/interfaces'
import { METHOD_META } from '@/features/invoices/payment-methods'
import { cn } from '@/lib/utils'

/** Every payment and refund on a bill, newest first. */
export function PaymentTimeline({ payments, currency }: { payments: Payment[]; currency: string }) {
  if (payments.length === 0) {
    return <p className="text-sm text-muted-foreground">No payments yet.</p>
  }
  const at = (p: Payment) => p.captured_at ?? p.created_at
  const sorted = [...payments].sort((a, b) => at(b).localeCompare(at(a)))

  return (
    <ol className="space-y-4">
      {sorted.map((p) => {
        const refund = p.amount_cents < 0
        // Desk payments get a generated reference that means nothing to people.
        const ref =
          p.metadata?.reference ||
          (p.provider_ref?.startsWith('manual') ? undefined : p.provider_ref)
        const method = METHOD_META[p.method] ?? METHOD_META.other
        const Icon =
          p.status === 'failed'
            ? CircleX
            : p.status === 'pending'
              ? CircleDashed
              : refund
                ? Undo2
                : method.icon
        return (
          <li key={p.id} className="flex gap-3 text-sm">
            <span
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                p.status === 'failed' || refund
                  ? 'bg-destructive/10 text-destructive'
                  : p.status === 'pending'
                    ? 'bg-muted text-muted-foreground'
                    : 'bg-primary/10 text-primary',
              )}
            >
              <Icon className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-3">
                <span className="font-medium">
                  {refund ? 'Refund' : method.label}
                  {p.status === 'failed' && ' failed'}
                  {p.status === 'pending' && ' pending'}
                </span>
                <span
                  className={cn(
                    'tabular-nums',
                    p.status === 'failed' && 'text-muted-foreground line-through',
                  )}
                >
                  {formatCents(p.amount_cents, p.currency || currency)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{formatDateTime(at(p))}</p>
              {(p.error || ref) && (
                <p className="break-all text-xs text-muted-foreground">
                  {p.error || `Ref ${ref}`}
                </p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
