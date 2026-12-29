import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import {
  ArrowLeft,
  Ban,
  ClipboardList,
  Download,
  Mail,
  MoreHorizontal,
  Pencil,
  Printer,
  Sparkles,
  Tag,
  Undo2,
  Wallet,
} from 'lucide-react'
import { toast } from 'sonner'

import { getApiErrorMessage, statusOf } from '@/lib/api-error'
import { hasPermission } from '@/lib/access-control'
import { useCurrentVenue, usePermissions } from '@/store/store.hooks'
import { useConfirm } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'

import { useInvoice, useVoidInvoice } from '@/features/invoices/hooks/use-invoices'
import { invoiceService } from '@/features/invoices/api/invoices.service'
import { formatCents, formatDateTime } from '@/features/invoices/format'
import { InvoiceBill } from '@/features/invoices/components/invoice-bill'
import { PaymentTimeline } from '@/features/invoices/components/payment-timeline'
import {
  ChargesDialog,
  PayInvoiceDialog,
  RefundInvoiceDialog,
  SendReceiptDialog,
} from '@/features/invoices/components/invoice-action-dialogs'
import { ApplyPromotionDialog } from '@/features/invoices/components/apply-promotion-dialog'
import { useAutoDiscount } from '@/features/loyalty/hooks/use-loyalty'
import { orderCode } from '@/features/orders/lib/format'

export function InvoiceDetail({ invoiceId }: { invoiceId: string }) {
  const perms = usePermissions()
  const canManage = hasPermission(perms, 'invoices.manage')
  const canViewOrders = hasPermission(perms, 'orders.view')
  const venue = useCurrentVenue()
  const canRefund = hasPermission(perms, 'invoices.refund')
  const navigate = useNavigate()
  const confirm = useConfirm()

  const { data: invoice, isLoading, isError, error } = useInvoice(invoiceId)
  const voidInvoice = useVoidInvoice(invoiceId)
  const autoDiscount = useAutoDiscount()

  const [payOpen, setPayOpen] = useState(false)
  const [receiptOpen, setReceiptOpen] = useState(false)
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
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <Skeleton className="h-[34rem] w-full rounded-xl" />
          <Skeleton className="h-72 w-full rounded-xl max-lg:order-first" />
        </div>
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

  const collected = invoice.total_cents > 0
    ? Math.min(100, Math.round((invoice.amount_paid_cents / invoice.total_cents) * 100))
    : 100
  const money = (cents: number) => formatCents(cents, invoice.currency)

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

  const pdfButton = (
    <Button variant="outline" className="flex-1" onClick={download} disabled={downloading}>
      <Download /> {downloading ? 'Preparing…' : 'PDF'}
    </Button>
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {backLink}
        {invoice.order_id && canViewOrders && (
          <Button variant="ghost" size="sm" asChild>
            <Link to="/orders/$orderId" params={{ orderId: invoice.order_id }}>
              <ClipboardList /> Order {orderCode(invoice.order_id)}
            </Link>
          </Button>
        )}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <InvoiceBill invoice={invoice} venueName={venue?.name ?? 'Your venue'} balance={balance} />

        <aside className="max-lg:contents lg:sticky lg:top-20 lg:space-y-6">
          <Card className="max-lg:order-first">
            <CardContent className="space-y-5 p-5">
              <div>
                <h1 className="font-sans text-sm font-medium tracking-normal text-muted-foreground">
                  Invoice {invoice.number}
                </h1>
                <p className="mt-2 font-display text-3xl font-semibold tabular-nums">
                  {money(payable ? balance : invoice.total_cents)}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {payable
                    ? 'Balance due'
                    : invoice.status === 'paid'
                      ? `Paid ${formatDateTime(invoice.paid_at)}`
                      : invoice.status === 'void'
                        ? `Voided ${formatDateTime(invoice.voided_at)}`
                        : 'Refunded'}
                </p>
              </div>

              {payable && invoice.amount_paid_cents > 0 && (
                <div className="space-y-1.5">
                  <div
                    role="progressbar"
                    aria-label="Paid so far"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={collected}
                    className="h-2 overflow-hidden rounded-full bg-muted"
                  >
                    <div
                      className="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none"
                      style={{ width: `${collected}%` }}
                    />
                  </div>
                  <p className="text-xs tabular-nums text-muted-foreground">
                    {money(invoice.amount_paid_cents)} of {money(invoice.total_cents)} paid
                  </p>
                </div>
              )}

              <div className="space-y-2">
                {canManage && payable && (
                  <Button size="lg" className="w-full" onClick={() => setPayOpen(true)}>
                    <Wallet /> Take payment
                  </Button>
                )}
                {canManage && refundable && (
                  <Button size="lg" className="w-full" onClick={() => setReceiptOpen(true)}>
                    <Mail /> Send receipt
                  </Button>
                )}
                {canRefund && refundable && (
                  <Button
                    variant="outline"
                    className="w-full text-destructive hover:text-destructive"
                    onClick={() => setRefundOpen(true)}
                  >
                    <Undo2 /> Refund
                  </Button>
                )}
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => window.print()}>
                    <Printer /> Print
                  </Button>
                  {pdfButton}
                  {canManage && !refundable && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="icon" aria-label="More actions">
                          <MoreHorizontal />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuItem onSelect={() => setReceiptOpen(true)}>
                          <Mail /> {payable ? 'Email this bill' : 'Email a copy'}
                        </DropdownMenuItem>
                        {payable && (
                          <>
                            <DropdownMenuItem onSelect={() => setChargesOpen(true)}>
                              <Pencil /> Tax, tip and discount
                            </DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => setApplyOpen(true)}>
                              <Tag /> Apply a promotion
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              disabled={autoDiscount.isPending}
                              onSelect={() => void doAutoDiscount()}
                            >
                              <Sparkles /> Find the best discount
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              disabled={voidInvoice.isPending}
                              className="text-destructive focus:text-destructive"
                              onSelect={() => void doVoid()}
                            >
                              <Ban /> Void this invoice
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-4 p-5">
              <h2 className="text-base font-semibold">Payments</h2>
              <PaymentTimeline payments={invoice.payments ?? []} currency={invoice.currency} />
            </CardContent>
          </Card>
        </aside>
      </div>

      <PayInvoiceDialog invoice={invoice} open={payOpen} onOpenChange={setPayOpen} />
      <RefundInvoiceDialog invoice={invoice} open={refundOpen} onOpenChange={setRefundOpen} />
      <SendReceiptDialog invoice={invoice} open={receiptOpen} onOpenChange={setReceiptOpen} />
      <ChargesDialog invoice={invoice} open={chargesOpen} onOpenChange={setChargesOpen} />
      <ApplyPromotionDialog invoice={invoice} open={applyOpen} onOpenChange={setApplyOpen} />
    </div>
  )
}
