import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import {
  ArrowLeft,
  Ban,
  Download,
  Mail,
  Pencil,
  Sparkles,
  Tag,
  Undo2,
  Wallet,
} from 'lucide-react'
import { toast } from 'sonner'

import { getApiErrorMessage, statusOf } from '@/lib/api-error'
import { hasPermission } from '@/lib/access-control'
import { usePermissions } from '@/store/store.hooks'
import { useConfirm } from '@/components/confirm-dialog'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'

import {
  useInvoice,
  useSendReceipt,
  useVoidInvoice,
} from '@/features/invoices/hooks/use-invoices'
import { invoiceService } from '@/features/invoices/api/invoices.service'
import { formatCents, formatDateTime } from '@/features/invoices/format'
import { InvoiceStatusBadge } from '@/features/invoices/components/invoice-status-badge'
import {
  ChargesDialog,
  PayInvoiceDialog,
  RefundInvoiceDialog,
} from '@/features/invoices/components/invoice-action-dialogs'
import { ApplyPromotionDialog } from '@/features/invoices/components/apply-promotion-dialog'
import { useAutoDiscount } from '@/features/loyalty/hooks/use-loyalty'

export function InvoiceDetail({ invoiceId }: { invoiceId: string }) {
  const perms = usePermissions()
  const canManage = hasPermission(perms, 'invoices.manage')
  const canRefund = hasPermission(perms, 'invoices.refund')
  const navigate = useNavigate()
  const confirm = useConfirm()

  const { data: invoice, isLoading, isError, error } = useInvoice(invoiceId)
  const voidInvoice = useVoidInvoice(invoiceId)
  const sendReceipt = useSendReceipt(invoiceId)
  const autoDiscount = useAutoDiscount()

  const [payOpen, setPayOpen] = useState(false)
  const [refundOpen, setRefundOpen] = useState(false)
  const [chargesOpen, setChargesOpen] = useState(false)
  const [applyOpen, setApplyOpen] = useState(false)
  const [downloading, setDownloading] = useState(false)

  const backLink = (
    <Button variant="ghost" size="sm" asChild>
      <Link to="/invoices">
        <ArrowLeft className="h-4 w-4" />
        Invoices
      </Link>
    </Button>
  )

  if (isLoading) {
    return (
      <div className="space-y-6">
        {backLink}
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    )
  }

  if (isError || !invoice) {
    return (
      <div className="space-y-6">
        {backLink}
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-sm text-destructive">
              {getApiErrorMessage(error, 'Could not load this invoice.')}
            </p>
            <Button variant="outline" onClick={() => navigate({ to: '/invoices' })}>
              Back to invoices
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const payable = invoice.status === 'draft' || invoice.status === 'open'
  const refundable = invoice.status === 'paid'
  const balance = Math.max(invoice.total_cents - invoice.amount_paid_cents, 0)

  const download = async () => {
    setDownloading(true)
    try {
      await invoiceService.downloadReceipt(invoice.id, invoice.number)
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not download the receipt'))
    } finally {
      setDownloading(false)
    }
  }

  const emailReceipt = () => {
    sendReceipt.mutate(undefined, {
      onSuccess: () => toast.success('Receipt emailed'),
      onError: (err) =>
        toast.error(getApiErrorMessage(err, 'Could not email the receipt')),
    })
  }

  const doVoid = async () => {
    const ok = await confirm({
      title: `Void invoice ${invoice.number}?`,
      description:
        'Voiding cancels this invoice and frees the order for a new bill. This cannot be undone.',
      tone: 'destructive',
      confirmLabel: 'Void invoice',
    })
    if (!ok) return
    voidInvoice.mutate(undefined, {
      onSuccess: () => toast.success('Invoice voided'),
      onError: (err) =>
        toast.error(getApiErrorMessage(err, 'Could not void the invoice')),
    })
  }

  const doAutoDiscount = async () => {
    const ok = await confirm({
      title: 'Apply best discount?',
      description:
        'Applies the single best eligible automatic discount to this invoice’s subtotal.',
      confirmLabel: 'Apply discount',
    })
    if (!ok) return
    autoDiscount.mutate(
      { invoiceId: invoice.id },
      {
        onSuccess: (res) =>
          res.discount_cents > 0
            ? toast.success(
                `Applied ${res.discount_name || 'discount'} · −${formatCents(
                  res.discount_cents,
                  invoice.currency,
                )}`,
              )
            : toast.info('No eligible discount for this invoice'),
        onError: (err) =>
          toast.error(
            statusOf(err) === 402
              ? 'Loyalty isn’t on your plan. Enable it in Subscription.'
              : getApiErrorMessage(err, 'Could not apply a discount'),
          ),
      },
    )
  }

  return (
    <div className="space-y-6">
      {backLink}

      <PageHeader
        title={`Invoice ${invoice.number}`}
        description={`Issued ${formatDateTime(invoice.issued_at)}${
          invoice.guest_name ? ` · ${invoice.guest_name}` : ''
        }`}
        actions={<InvoiceStatusBadge status={invoice.status} />}
      />

      {/* Actions */}
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={download} disabled={downloading}>
          <Download className="h-4 w-4" />
          {downloading ? 'Opening…' : 'Receipt PDF'}
        </Button>
        {canManage && (
          <Button
            variant="outline"
            size="sm"
            onClick={emailReceipt}
            disabled={sendReceipt.isPending}
          >
            <Mail className="h-4 w-4" />
            {sendReceipt.isPending ? 'Sending…' : 'Email receipt'}
          </Button>
        )}
        {canManage && payable && (
          <>
            <Button variant="outline" size="sm" onClick={() => setChargesOpen(true)}>
              <Pencil className="h-4 w-4" />
              Adjust charges
            </Button>
            <Button variant="outline" size="sm" onClick={() => setApplyOpen(true)}>
              <Tag className="h-4 w-4" />
              Apply promotion
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={doAutoDiscount}
              disabled={autoDiscount.isPending}
            >
              <Sparkles className="h-4 w-4" />
              Apply best discount
            </Button>
            <Button size="sm" onClick={() => setPayOpen(true)}>
              <Wallet className="h-4 w-4" />
              Take payment
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={doVoid}
              disabled={voidInvoice.isPending}
            >
              <Ban className="h-4 w-4" />
              Void
            </Button>
          </>
        )}
        {canRefund && refundable && (
          <Button variant="destructive" size="sm" onClick={() => setRefundOpen(true)}>
            <Undo2 className="h-4 w-4" />
            Refund
          </Button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Line items */}
        <Card className="lg:col-span-2">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Unit</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(invoice.items ?? []).length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground">
                      No line items.
                    </TableCell>
                  </TableRow>
                )}
                {(invoice.items ?? []).map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.description}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {item.quantity}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatCents(item.unit_price_cents, invoice.currency)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatCents(item.line_total_cents, invoice.currency)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Totals */}
        <Card>
          <CardContent className="space-y-1 p-5 text-sm">
            <Row label="Subtotal" value={formatCents(invoice.subtotal_cents, invoice.currency)} />
            <Row label="Tax" value={formatCents(invoice.tax_cents, invoice.currency)} />
            <Row label="Tip" value={formatCents(invoice.tip_cents, invoice.currency)} />
            <Row
              label="Discount"
              value={`− ${formatCents(invoice.discount_cents, invoice.currency)}`}
            />
            <Separator className="my-2" />
            <Row
              label="Total"
              value={formatCents(invoice.total_cents, invoice.currency)}
              strong
            />
            <Row label="Paid" value={formatCents(invoice.amount_paid_cents, invoice.currency)} />
            <Row label="Balance" value={formatCents(balance, invoice.currency)} strong />
          </CardContent>
        </Card>
      </div>

      {/* Payments */}
      {(invoice.payments ?? []).length > 0 && (
        <Card>
          <CardContent className="space-y-2 p-5">
            <h3 className="text-sm font-medium">Payments</h3>
            <div className="space-y-1 text-sm">
              {(invoice.payments ?? []).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-md border border-border px-3 py-2"
                >
                  <span className="capitalize text-muted-foreground">
                    {p.method.replace('_', ' ')} · {p.status}
                  </span>
                  <span className={p.amount_cents < 0 ? 'text-destructive' : ''}>
                    {formatCents(p.amount_cents, p.currency || invoice.currency)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sub-dialogs */}
      <PayInvoiceDialog invoice={invoice} open={payOpen} onOpenChange={setPayOpen} />
      <RefundInvoiceDialog invoice={invoice} open={refundOpen} onOpenChange={setRefundOpen} />
      <ChargesDialog invoice={invoice} open={chargesOpen} onOpenChange={setChargesOpen} />
      <ApplyPromotionDialog invoice={invoice} open={applyOpen} onOpenChange={setApplyOpen} />
    </div>
  )
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={strong ? 'font-semibold tabular-nums' : 'tabular-nums'}>{value}</span>
    </div>
  )
}
