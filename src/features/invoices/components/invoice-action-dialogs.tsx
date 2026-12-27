import { useEffect, useMemo } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { hasPermission } from '@/lib/access-control'
import { getApiErrorMessage } from '@/lib/api-error'
import { usePermissions } from '@/store/store.hooks'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import {
  usePayInvoice,
  useRefundInvoice,
  useSetCharges,
  useCreateInvoice,
  useInvoices,
} from '@/features/invoices/hooks/use-invoices'
import {
  chargesSchema,
  createInvoiceSchema,
  paySchema,
  refundSchema,
  type ChargesValues,
  type CreateInvoiceValues,
  type PayValues,
  type RefundValues,
} from '@/features/invoices/schemas/invoices.schema'
import { centsToInput, formatCents, toCents } from '@/features/invoices/format'
import type { Invoice, PaymentMethod } from '@/features/invoices/interfaces'
import { useOrders } from '@/features/orders/hooks/use-orders'
import type { Order } from '@/features/orders/interfaces'
import { orderCode } from '@/features/orders/lib/format'

interface ActionProps {
  invoice: Invoice
  open: boolean
  onOpenChange: (open: boolean) => void
}

const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: 'cash', label: 'Cash' },
  { value: 'card', label: 'Card' },
  { value: 'mobile_money', label: 'Mobile money' },
  { value: 'bank_transfer', label: 'Bank transfer' },
  { value: 'other', label: 'Other' },
]

// ─── Pay ────────────────────────────────────────────────────────────────────
export function PayInvoiceDialog({ invoice, open, onOpenChange }: ActionProps) {
  const pay = usePayInvoice(invoice.id)
  const balance = Math.max(invoice.total_cents - invoice.amount_paid_cents, 0)

  const form = useForm<PayValues>({
    resolver: zodResolver(paySchema),
    defaultValues: { method: 'cash', amount: centsToInput(balance), reference: '' },
  })

  useEffect(() => {
    if (open) {
      form.reset({ method: 'cash', amount: centsToInput(balance), reference: '' })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, invoice.id])

  const onSubmit = (values: PayValues) => {
    pay.mutate(
      {
        provider: 'manual',
        method: values.method,
        amount_cents: values.amount ? toCents(values.amount) : balance,
        idempotency_key:
          typeof crypto !== 'undefined' && 'randomUUID' in crypto
            ? crypto.randomUUID()
            : `pay-${invoice.id}-${Date.now()}`,
        reference: values.reference || undefined,
      },
      {
        onSuccess: () => {
          toast.success('Payment recorded')
          onOpenChange(false)
        },
        onError: (err) => toast.error(getApiErrorMessage(err, 'Could not record payment')),
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Take payment</DialogTitle>
          <DialogDescription>
            Balance due {formatCents(balance, invoice.currency)} on invoice {invoice.number}.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="method"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Method</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a method" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {PAYMENT_METHODS.map((m) => (
                        <SelectItem key={m.value} value={m.value}>
                          {m.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <Input inputMode="decimal" placeholder="0.00" {...field} />
                  </FormControl>
                  <FormDescription>
                    Leave as-is to settle the full balance. Partial amounts are allowed.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="reference"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reference (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Receipt or transaction ref" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={pay.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={pay.isPending}>
                {pay.isPending ? 'Recording…' : 'Record payment'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

// ─── Refund ─────────────────────────────────────────────────────────────────
export function RefundInvoiceDialog({ invoice, open, onOpenChange }: ActionProps) {
  const refund = useRefundInvoice(invoice.id)

  const form = useForm<RefundValues>({
    resolver: zodResolver(refundSchema),
    defaultValues: { amount: centsToInput(invoice.amount_paid_cents), reason: '' },
  })

  useEffect(() => {
    if (open) {
      form.reset({ amount: centsToInput(invoice.amount_paid_cents), reason: '' })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, invoice.id])

  const onSubmit = (values: RefundValues) => {
    refund.mutate(
      {
        amount_cents: values.amount ? toCents(values.amount) : undefined,
        reason: values.reason || undefined,
      },
      {
        onSuccess: () => {
          toast.success('Refund issued')
          onOpenChange(false)
        },
        onError: (err) => toast.error(getApiErrorMessage(err, 'Could not issue refund')),
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Issue refund</DialogTitle>
          <DialogDescription>
            Paid {formatCents(invoice.amount_paid_cents, invoice.currency)} on invoice{' '}
            {invoice.number}.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <Input inputMode="decimal" placeholder="0.00" {...field} />
                  </FormControl>
                  <FormDescription>Leave as-is for a full refund.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reason (optional)</FormLabel>
                  <FormControl>
                    <Textarea rows={3} placeholder="Why is this being refunded?" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={refund.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" variant="destructive" disabled={refund.isPending}>
                {refund.isPending ? 'Refunding…' : 'Issue refund'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

// ─── Charges (tax / tip / discount) ──────────────────────────────────────────
export function ChargesDialog({ invoice, open, onOpenChange }: ActionProps) {
  const setCharges = useSetCharges(invoice.id)

  const form = useForm<ChargesValues>({
    resolver: zodResolver(chargesSchema),
    defaultValues: {
      tax: centsToInput(invoice.tax_cents),
      tip: centsToInput(invoice.tip_cents),
      discount: centsToInput(invoice.discount_cents),
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        tax: centsToInput(invoice.tax_cents),
        tip: centsToInput(invoice.tip_cents),
        discount: centsToInput(invoice.discount_cents),
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, invoice.id])

  const onSubmit = (values: ChargesValues) => {
    setCharges.mutate(
      {
        tax_cents: toCents(values.tax),
        tip_cents: toCents(values.tip),
        discount_cents: toCents(values.discount),
      },
      {
        onSuccess: () => {
          toast.success('Charges updated')
          onOpenChange(false)
        },
        onError: (err) => toast.error(getApiErrorMessage(err, 'Could not update charges')),
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adjust charges</DialogTitle>
          <DialogDescription>
            Subtotal {formatCents(invoice.subtotal_cents, invoice.currency)}. Tax, tip and
            discount re-compute the total.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {(['tax', 'tip', 'discount'] as const).map((name) => (
                <FormField
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="capitalize">{name}</FormLabel>
                      <FormControl>
                        <Input inputMode="decimal" placeholder="0.00" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={setCharges.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={setCharges.isPending}>
                {setCharges.isPending ? 'Saving…' : 'Save charges'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

// ─── Create ─────────────────────────────────────────────────────────────────
const EMPTY_INVOICE: CreateInvoiceValues = {
  order_id: '',
  tax: '',
  tip: '',
  discount: '',
  guest_name: '',
  guest_email: '',
  guest_phone: '',
  notes: '',
}

export function CreateInvoiceDialog({
  open,
  onOpenChange,
  order,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Bill this order. Without it, the dialog offers the orders not yet billed. */
  order?: Order
}) {
  const create = useCreateInvoice()
  const navigate = useNavigate()
  const canListOrders = hasPermission(usePermissions(), 'orders.view')
  const ordersQuery = useOrders({}, open && !order && canListOrders)
  const invoicesQuery = useInvoices({}, open && !order)

  const billable = useMemo(() => {
    const billed = new Set(
      (invoicesQuery.data ?? []).filter((i) => i.status !== 'void').map((i) => i.order_id),
    )
    return (ordersQuery.data ?? [])
      .filter((o) => o.status !== 'cancelled' && !billed.has(o.id))
      .sort((a, b) => b.placed_at.localeCompare(a.placed_at))
  }, [ordersQuery.data, invoicesQuery.data])
  const loadingOrders = ordersQuery.isLoading || invoicesQuery.isLoading

  const form = useForm<CreateInvoiceValues>({
    resolver: zodResolver(createInvoiceSchema),
    defaultValues: EMPTY_INVOICE,
  })
  const chosen = order ?? billable.find((o) => o.id === form.watch('order_id'))

  useEffect(() => {
    if (!open) return
    form.reset({
      ...EMPTY_INVOICE,
      order_id: order?.id ?? '',
      guest_name: order?.guest_name ?? '',
      guest_phone: order?.guest_phone ?? '',
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, order?.id])

  const onSubmit = (values: CreateInvoiceValues) => {
    create.mutate(
      {
        order_id: values.order_id,
        tax_cents: toCents(values.tax),
        tip_cents: toCents(values.tip),
        discount_cents: toCents(values.discount),
        guest_name: values.guest_name || undefined,
        guest_email: values.guest_email || undefined,
        guest_phone: values.guest_phone || undefined,
        notes: values.notes || undefined,
      },
      {
        onSuccess: (invoice) => {
          toast.success(`Invoice ${invoice.number} created`)
          onOpenChange(false)
          void navigate({ to: '/invoices/$invoiceId', params: { invoiceId: invoice.id } })
        },
        onError: (err) => toast.error(getApiErrorMessage(err, 'Could not create invoice')),
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New invoice</DialogTitle>
          <DialogDescription>
            {chosen
              ? `Bills order ${orderCode(chosen.id)}: ${formatCents(chosen.subtotal_cents, chosen.currency)} before tax, tip and discount.`
              : 'Pick an order to bill. Its items and prices are copied onto the invoice.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {!order && (
              <FormField
                control={form.control}
                name="order_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Order</FormLabel>
                    {loadingOrders ? (
                      <Skeleton className="h-9 w-full" />
                    ) : (
                      <Select
                        value={field.value}
                        onValueChange={(id) => {
                          field.onChange(id)
                          const picked = billable.find((o) => o.id === id)
                          form.setValue('guest_name', picked?.guest_name ?? '')
                          form.setValue('guest_phone', picked?.guest_phone ?? '')
                        }}
                        disabled={billable.length === 0}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Choose an order" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {billable.map((o) => (
                            <SelectItem key={o.id} value={o.id}>
                              {orderCode(o.id)}
                              {o.guest_name ? ` · ${o.guest_name}` : ''} ·{' '}
                              {formatCents(o.subtotal_cents, o.currency)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                    {!loadingOrders && billable.length === 0 && (
                      <FormDescription>
                        {!canListOrders
                          ? 'You need access to orders to bill one.'
                          : ordersQuery.isError || invoicesQuery.isError
                            ? 'Could not load the orders. Close this and try again.'
                            : 'Every order already has an invoice.'}
                      </FormDescription>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {(['tax', 'tip', 'discount'] as const).map((name) => (
                <FormField
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="capitalize">{name}</FormLabel>
                      <FormControl>
                        <Input inputMode="decimal" placeholder="0.00" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
            </div>
            <FormField
              control={form.control}
              name="guest_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Guest name (optional)</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="guest_email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Guest email (optional)</FormLabel>
                    <FormControl>
                      <Input type="email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="guest_phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Guest phone (optional)</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (optional)</FormLabel>
                  <FormControl>
                    <Textarea rows={2} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={create.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={create.isPending}>
                {create.isPending ? 'Creating…' : 'Create invoice'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
