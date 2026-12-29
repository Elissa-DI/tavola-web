import { Mail, Phone } from 'lucide-react'

import { Logo } from '@/components/brand/logo'
import { InvoiceStatusBadge } from '@/features/invoices/components/invoice-status-badge'
import { formatCents, formatDateTime } from '@/features/invoices/format'
import type { Invoice } from '@/features/invoices/interfaces'
import { cn } from '@/lib/utils'
import './invoice-print.css'

/** The bill itself, laid out like the paper one. This is the part that prints. */
export function InvoiceBill({
  invoice,
  venueName,
  balance,
}: {
  invoice: Invoice
  venueName: string
  balance: number
}) {
  const money = (cents: number) => formatCents(cents, invoice.currency)
  const items = invoice.items ?? []
  const hasGuest = invoice.guest_name || invoice.guest_email || invoice.guest_phone

  return (
    <article
      aria-label={`Invoice ${invoice.number}`}
      className="invoice-bill overflow-hidden rounded-xl border bg-card text-card-foreground"
    >
      <header className="flex flex-col gap-6 border-b p-5 sm:flex-row sm:justify-between sm:p-8">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold">{venueName}</h2>
          <p className="text-sm text-muted-foreground">Thank you for dining with us.</p>
        </div>
        <div className="space-y-1.5 sm:text-right">
          <p className="font-medium tabular-nums">{invoice.number}</p>
          <p className="text-sm text-muted-foreground">
            Issued {formatDateTime(invoice.issued_at)}
          </p>
          <InvoiceStatusBadge status={invoice.status} />
        </div>
      </header>

      <div className="space-y-6 p-5 sm:p-8">
        {hasGuest && (
          <section aria-label="Billed to" className="text-sm">
            <p className="text-muted-foreground">Billed to</p>
            <p className="mt-1 text-base font-medium">{invoice.guest_name || 'Guest'}</p>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
              {invoice.guest_email && (
                <span className="inline-flex min-w-0 items-center gap-1.5 break-all">
                  <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden /> {invoice.guest_email}
                </span>
              )}
              {invoice.guest_phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden /> {invoice.guest_phone}
                </span>
              )}
            </div>
          </section>
        )}

        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-muted-foreground">
              <th className="pb-2 font-medium">Item</th>
              <th className="hidden pb-2 text-right font-medium sm:table-cell print:table-cell">
                Unit price
              </th>
              <th className="hidden pb-2 text-right font-medium sm:table-cell print:table-cell">
                Qty
              </th>
              <th className="pb-2 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {items.map((item) => (
              <tr key={item.id}>
                <td className="py-3 pr-3">
                  <span className="font-medium">{item.description}</span>
                  <span className="block text-xs tabular-nums text-muted-foreground sm:hidden print:hidden">
                    {item.quantity} × {money(item.unit_price_cents)}
                  </span>
                </td>
                <td className="hidden py-3 text-right tabular-nums text-muted-foreground sm:table-cell print:table-cell">
                  {money(item.unit_price_cents)}
                </td>
                <td className="hidden py-3 text-right tabular-nums text-muted-foreground sm:table-cell print:table-cell">
                  {item.quantity}
                </td>
                <td className="py-3 text-right font-medium tabular-nums">
                  {money(item.line_total_cents)}
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={4} className="py-6 text-center text-muted-foreground">
                  No items on this bill.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        <dl className="ml-auto w-full space-y-2 border-t pt-4 text-sm sm:max-w-xs">
          <Total label="Subtotal" value={money(invoice.subtotal_cents)} />
          {invoice.discount_cents > 0 && (
            <Total label="Discount" value={`− ${money(invoice.discount_cents)}`} />
          )}
          {invoice.tax_cents > 0 && <Total label="Tax" value={money(invoice.tax_cents)} />}
          {invoice.tip_cents > 0 && <Total label="Tip" value={money(invoice.tip_cents)} />}
          <Total label="Total" value={money(invoice.total_cents)} strong />
          {invoice.amount_paid_cents > 0 && (
            <Total label="Paid" value={`− ${money(invoice.amount_paid_cents)}`} />
          )}
          {(invoice.status === 'open' || invoice.status === 'draft') && (
            <Total label="Balance due" value={money(balance)} strong />
          )}
        </dl>

        {invoice.notes && (
          <section className="border-t pt-4 text-sm">
            <p className="text-muted-foreground">Notes</p>
            <p className="mt-1 whitespace-pre-line">{invoice.notes}</p>
          </section>
        )}
      </div>

      <footer className="hidden border-t p-6 text-xs text-muted-foreground print:flex print:items-center print:justify-between">
        <span>{venueName}</span>
        <Logo />
      </footer>
    </article>
  )
}

function Total({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={cn('flex justify-between gap-6', strong && 'text-base font-semibold')}>
      <dt className={cn(!strong && 'text-muted-foreground')}>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  )
}
