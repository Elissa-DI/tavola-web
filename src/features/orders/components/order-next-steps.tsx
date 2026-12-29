import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowUpRight,
  Check,
  ChefHat,
  CircleCheckBig,
  type LucideIcon,
  Receipt,
  Send,
  Utensils,
  Wallet,
} from 'lucide-react'
import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'
import {
  CreateInvoiceDialog,
  PayInvoiceDialog,
} from '@/features/invoices/components/invoice-action-dialogs'
import { useInvoice } from '@/features/invoices/hooks/use-invoices'
import { type PayTiming, useVenueSettings } from '@/features/venue-settings'
import { hasPermission } from '@/lib/access-control'
import { getApiErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import { usePermissions } from '@/store/store.hooks'
import { useReleaseOrder } from '../hooks/use-orders'
import type { Order } from '../interfaces'
import { placeOf } from '../lib/format'
import { awaitsPayment } from '../lib/status'

interface Step {
  label: string
  icon: LucideIcon
  done: boolean
}

/** The road from order to free table, in the order it happens for this guest. */
function stepsOf(order: Order): Step[] {
  const prepared = ['ready', 'served', 'completed'].includes(order.status)
  const served = ['served', 'completed'].includes(order.status)
  const paid = order.bill?.status === 'paid' || order.bill?.status === 'refunded'
  const pay: Step[] = [
    { label: 'Bill', icon: Receipt, done: !!order.bill },
    { label: 'Paid', icon: Wallet, done: paid },
  ]
  const serve: Step[] = [
    { label: 'Ready', icon: ChefHat, done: prepared },
    { label: 'Served', icon: Utensils, done: served },
  ]
  return [
    ...(order.pay_first ? [...pay, ...serve] : [...serve, ...pay]),
    {
      label: order.table_id ? 'Table free' : 'Finished',
      icon: CircleCheckBig,
      done: order.status === 'completed',
    },
  ]
}

/** One sentence: what is going on, and what the person looking has to do. */
function adviceFor(order: Order, canBill: boolean, prepares: boolean, rule?: PayTiming): { title: string; text: string } {
  const place = placeOf(order)
  const money = canBill ? '' : ' A cashier or manager does this.'
  const billed = order.bill?.status === 'open' || order.bill?.status === 'draft'
  if (order.status === 'completed') {
    return {
      title: 'All done',
      text: order.table_id
        ? 'Served and paid. The table is free again, unless it has another order.'
        : 'Served and paid. Nothing is left to do.',
    }
  }
  if (awaitsPayment(order)) {
    return {
      title: 'Take the payment first',
      text: `The kitchen and bar get this order as soon as it is paid.${money}`,
    }
  }
  if (order.status === 'served') {
    return billed
      ? { title: 'Take the payment', text: `The bill is ready. Once it is paid, ${place} is finished.${money}` }
      : { title: 'Bring the bill', text: `Everything is on the table. When the guests ask, create the bill.${money}` }
  }
  if (prepares && order.status !== 'ready') {
    return {
      title: 'For your station',
      text: 'Press Start preparing when you begin, and Done when it can go out.',
    }
  }
  return {
    title: order.status === 'ready' ? 'On its way to the guest' : 'Being prepared',
    text: order.bill?.status === 'paid'
      ? 'It is already paid. Once it is served, the order closes by itself.'
      : rule === 'any'
        ? `The guest can pay now, or any time until they leave.${money}`
        : 'Nothing to do yet. The bill comes after it is served.',
  }
}

/** Says what follows, and offers the one thing to press. */
export function OrderNextSteps({ order }: { order: Order }) {
  const perms = usePermissions()
  const canBill = hasPermission(perms, 'invoices.manage')
  // The kitchen and the bar: they have no part in the bill.
  const prepares =
    !canBill &&
    !hasPermission(perms, 'orders.create') &&
    hasPermission(perms, 'stations.view') &&
    hasPermission(perms, 'orders.update')
  const canSeeBill = hasPermission(perms, 'invoices.view')
  const rule = useVenueSettings().data?.pay_timing
  // Where paying first is the rule, a manager makes the exception.
  const canRelease = hasPermission(
    perms,
    rule === 'any' || rule === 'after' ? 'orders.create' : 'stations.manage',
  )
  const confirm = useConfirm()
  const release = useReleaseOrder()
  const [billing, setBilling] = useState(false)
  const [paying, setPaying] = useState(false)

  const payable = order.bill?.status === 'open' || order.bill?.status === 'draft'
  const invoice = useInvoice(canBill && payable ? order.bill?.id : undefined).data

  if (order.status === 'cancelled') return null

  const steps = stepsOf(order)
  const next = steps.findIndex((s) => !s.done)
  const { title, text } = adviceFor(order, canBill, prepares, rule)
  const waiting = awaitsPayment(order)
  const due = waiting || order.status === 'served'

  const prepareNow = async () => {
    const ok = await confirm({
      title: 'Prepare it before it is paid?',
      description: 'The kitchen and bar get the order now, and the guest pays at the end.',
      confirmLabel: 'Prepare now',
    })
    if (!ok) return
    try {
      await release.mutateAsync(order.id)
      toast.success('Sent. The guest pays at the end')
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not send the order'))
    }
  }

  return (
    <section
      aria-label="What happens next"
      className={cn('space-y-5 rounded-xl border bg-card p-5', due && 'border-primary')}
    >
      <ol className="grid grid-cols-5 gap-1">
        {steps.map((step, i) => {
          const current = i === next
          const Icon = step.done ? Check : step.icon
          return (
            <li
              key={step.label}
              aria-current={current ? 'step' : undefined}
              className="relative flex flex-col items-center gap-1.5 text-center"
            >
              {i > 0 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2',
                    step.done ? 'bg-primary' : 'bg-border',
                  )}
                />
              )}
              <span
                className={cn(
                  'relative z-10 flex size-8 items-center justify-center rounded-full border transition-colors duration-500',
                  step.done
                    ? 'border-primary bg-primary text-primary-foreground'
                    : current
                      ? 'border-primary bg-card text-primary'
                      : 'bg-card text-muted-foreground',
                )}
              >
                <Icon className="size-4" />
              </span>
              <span
                className={cn(
                  'text-xs sm:text-sm',
                  step.done || current ? 'font-medium' : 'text-muted-foreground',
                )}
              >
                {step.label}
                <span className="sr-only">{step.done ? ', done' : ''}</span>
              </span>
            </li>
          )
        })}
      </ol>

      <div className="flex flex-col gap-4 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="text-sm text-muted-foreground">{text}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {waiting && canRelease && (
            <Button variant="outline" onClick={() => void prepareNow()} disabled={release.isPending}>
              <Send /> Prepare now, pay later
            </Button>
          )}
          {order.bill && canSeeBill && (
            <Button variant="outline" asChild>
              <Link to="/invoices/$invoiceId" params={{ invoiceId: order.bill.id }}>
                {order.bill.number} <ArrowUpRight />
              </Link>
            </Button>
          )}
          {canBill && !order.bill && (
            <Button variant={due ? 'default' : 'outline'} onClick={() => setBilling(true)}>
              <Receipt /> Create the bill
            </Button>
          )}
          {canBill && payable && (
            <Button
              variant={due ? 'default' : 'outline'}
              onClick={() => setPaying(true)}
              disabled={!invoice}
            >
              <Wallet /> Take payment
            </Button>
          )}
        </div>
      </div>

      {canBill && (
        <CreateInvoiceDialog
          open={billing}
          onOpenChange={setBilling}
          order={order}
          onCreated={() => setPaying(true)}
        />
      )}
      {invoice && (
        <PayInvoiceDialog invoice={invoice} open={paying} onOpenChange={setPaying} />
      )}
    </section>
  )
}
