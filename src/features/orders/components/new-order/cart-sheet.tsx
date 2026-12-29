import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ListChecks,
  Plus,
  Send,
  ShoppingBag,
  Store,
  Wallet,
  Wine,
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import { hasPermission } from '@/lib/access-control'
import { getApiErrorMessage } from '@/lib/api-error'
import { usePermissions } from '@/store/store.hooks'
import { type PayTiming, useVenueSettings } from '@/features/venue-settings'
import type { Cart } from '../../hooks/use-cart'
import type { OrderDraft } from '../../hooks/use-order-draft'
import { useCreateOrder } from '../../hooks/use-orders'
import type { CreateOrderPayload, Order } from '../../interfaces'
import { formatCents, orderCode, placeOf } from '../../lib/format'
import { useRetryKey } from '../../lib/ids'
import { refusedLines } from '../../lib/refused-lines'
import { awaitsPayment, DRINKS_OPTIONS, PAY_OPTIONS } from '../../lib/status'
import {
  type CartLine,
  checkoutSchema,
  type CheckoutValues,
} from '../../schemas/order.schema'
import { CartLines } from '../cart-lines'
import { ChoiceCards } from '../choice-cards'
import { TablePicker } from './table-picker'

const TYPES = [
  { value: 'dine_in', label: 'Dine-in', icon: Store },
  { value: 'takeaway', label: 'Takeaway', icon: ShoppingBag },
] as const

/** Everything prepared in one known place has nothing to wait for. */
const isMixed = (lines: CartLine[]) =>
  new Set(lines.map((l) => l.station_id ?? 'unknown')).size > 1 || lines.some((l) => !l.station_id)

function toPayload(lines: CartLine[], v: CheckoutValues, rule?: PayTiming): CreateOrderPayload {
  return {
    type: v.type,
    table_id: v.type === 'dine_in' ? v.table_id : undefined,
    guest_name: v.guest_name || undefined,
    guest_phone: v.guest_phone || undefined,
    notes: v.notes || undefined,
    drinks_timing: isMixed(lines) ? v.drinks_timing : 'immediate',
    pay_first: rule === 'any' ? v.pay_first : undefined,
    lines: lines.map((l) => ({
      menu_item_id: l.menu_item_id,
      variant_id: l.variant_id,
      quantity: l.quantity,
      notes: l.notes || undefined,
      modifier_ids: l.modifiers.length > 0 ? l.modifiers.map((m) => m.id) : undefined,
    })),
  }
}

function SheetHead({ title, description, onBack }: { title: string; description: string; onBack?: () => void }) {
  return (
    <div className="flex items-center gap-2 border-b px-6 py-4 pr-14">
      {onBack && (
        <Button type="button" size="icon" variant="ghost" className="-ml-2" aria-label="Back to the dishes" onClick={onBack}>
          <ArrowLeft />
        </Button>
      )}
      <div className="min-w-0">
        <SheetTitle className="text-xl font-semibold">{title}</SheetTitle>
        <SheetDescription>{description}</SheetDescription>
      </div>
    </div>
  )
}

const STEP =
  'flex min-h-0 flex-1 flex-col motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-right-8 motion-safe:duration-300'

function Checkout({
  cart,
  currency,
  draft,
  keyFor,
  onBack,
  onPlaced,
}: {
  cart: Cart
  currency: string
  draft: OrderDraft
  /** Kept outside this step: going back must not make a retry a new order. */
  keyFor: (body: unknown) => string
  onBack: () => void
  onPlaced: (order: Order) => void
}) {
  const createOrder = useCreateOrder()
  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: draft.values,
  })
  const { setValues } = draft
  useEffect(() => {
    const watching = form.watch(() => setValues(form.getValues()))
    return () => watching.unsubscribe()
  }, [form, setValues])
  const type = form.watch('type')
  const rule = useVenueSettings().data?.pay_timing
  const asked = form.watch('pay_first')
  const payFirst = rule === 'first' || (rule === 'any' && asked)

  const submit = form.handleSubmit(async (values) => {
    const payload = toPayload(cart.lines, values, rule)
    try {
      onPlaced(await createOrder.mutateAsync({ ...payload, client_key: keyFor(payload) }))
    } catch (err) {
      const refused = refusedLines(err)
      if (refused) {
        cart.flag(refused)
        onBack()
        return
      }
      toast.error(getApiErrorMessage(err, 'Could not place the order'))
    }
  })

  return (
    <Form {...form}>
      <form onSubmit={submit} className={STEP}>
        <SheetHead title="Where does it go?" description={payFirst ? 'Then take the payment, and the kitchen gets it.' : 'Last step before the kitchen gets it.'} onBack={onBack} />
        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-6 py-5">
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <ChoiceCards label="Order type" value={field.value} onChange={field.onChange} options={[...TYPES]} />
            )}
          />
          {type === 'dine_in' && (
            <FormField
              control={form.control}
              name="table_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Table</FormLabel>
                  <TablePicker value={field.value} onChange={(id) => form.setValue('table_id', id, { shouldValidate: true })} />
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
          {isMixed(cart.lines) && (
            <FormField
              control={form.control}
              name="drinks_timing"
              render={({ field }) => (
                <div className="space-y-2">
                  <p className="flex items-center gap-2 text-sm font-medium">
                    <Wine className="size-4" /> When should drinks come?
                  </p>
                  <ChoiceCards label="Drinks" value={field.value} onChange={field.onChange} options={DRINKS_OPTIONS} />
                </div>
              )}
            />
          )}
          {rule === 'any' ? (
            <FormField
              control={form.control}
              name="pay_first"
              render={({ field }) => (
                <div className="space-y-2">
                  <p className="flex items-center gap-2 text-sm font-medium">
                    <Wallet className="size-4" /> When does the guest want to pay?
                  </p>
                  <ChoiceCards
                    label="Payment"
                    value={field.value ? 'first' : 'after'}
                    onChange={(v) => field.onChange(v === 'first')}
                    options={PAY_OPTIONS}
                  />
                </div>
              )}
            />
          ) : (
            rule && (
              <p className="flex items-center gap-2 rounded-xl bg-muted px-4 py-3 text-sm">
                <Wallet className="size-4 shrink-0 text-primary" />
                {rule === 'first'
                  ? 'The guest pays first. It is prepared once it is paid.'
                  : 'The guest pays at the end. It is prepared right away.'}
              </p>
            )
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="guest_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Guest name (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Sam Uwase" autoComplete="off" {...field} />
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
                  <FormLabel>Phone (optional)</FormLabel>
                  <FormControl>
                    <Input type="tel" placeholder="+250 788 000 000" autoComplete="off" {...field} />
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
                <FormLabel>Note for the whole order (optional)</FormLabel>
                <FormControl>
                  <Textarea rows={2} placeholder="Birthday table, bring everything together" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="border-t px-6 py-4">
          <Button type="submit" className="h-12 w-full rounded-full text-base" disabled={createOrder.isPending}>
            <Send /> {createOrder.isPending ? 'Sending…' : 'Place order'}
            <span className="tabular-nums">{formatCents(cart.totalCents, currency)}</span>
          </Button>
        </div>
      </form>
    </Form>
  )
}

function OrderSent({ order, onAgain }: { order: Order; onAgain: () => void }) {
  const tickets = order.tickets ?? []
  const stations = tickets.map((t) => t.station_name).filter(Boolean)
  const unrouted = tickets.some((t) => !t.station_id)
  const unpaid = awaitsPayment(order)
  const canTakePayment = hasPermission(usePermissions(), 'invoices.manage')
  return (
    <div className={STEP}>
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <span className="flex size-20 items-center justify-center rounded-full bg-primary text-primary-foreground motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:duration-500">
          <Check className="size-10" strokeWidth={3} />
        </span>
        <SheetTitle className="mt-6 text-2xl font-semibold">{unpaid ? 'Order saved' : 'Order sent'}</SheetTitle>
        <SheetDescription className="mt-2 max-w-xs text-balance text-base">
          {placeOf(order)}, {orderCode(order.id)}.
          {!unpaid && stations.length > 0 && ` ${stations.join(' and ')} got it.`}
          {!unpaid && unrouted && ' A manager was asked where to prepare part of it.'}
        </SheetDescription>
        <p className="mt-4 max-w-xs text-balance text-sm text-muted-foreground">
          {unpaid
            ? `${canTakePayment ? 'Take the payment now.' : 'A cashier or manager takes the payment.'} The kitchen and bar get the order as soon as it is paid.`
            : 'You will be told when it is ready. There is nothing else to do.'}
        </p>
      </div>
      <div className="grid gap-2 border-t px-6 py-4 sm:grid-cols-2">
        <Button variant={unpaid ? 'default' : 'outline'} className="h-12 rounded-full" asChild>
          <Link to="/orders/$orderId" params={{ orderId: order.id }}>
            {unpaid && canTakePayment ? <Wallet /> : <ListChecks />}{' '}
            {unpaid && canTakePayment ? 'Take payment' : 'Follow it'}
          </Link>
        </Button>
        <Button variant={unpaid ? 'outline' : 'default'} className="h-12 rounded-full" onClick={onAgain}>
          <Plus /> New order
        </Button>
      </div>
    </div>
  )
}

interface CartSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  cart: Cart
  currency: string
  draft: OrderDraft
  onChooseAgain: (line: CartLine) => void
}

/** The order so far, then where it goes, then the confirmation. */
export function CartSheet({ open, onOpenChange, cart, currency, draft, onChooseAgain }: CartSheetProps) {
  const confirm = useConfirm()
  const keyFor = useRetryKey()
  const { step, setStep } = draft
  const [placed, setPlaced] = useState<Order | null>(null)

  const change = (next: boolean) => {
    onOpenChange(next)
    // The step is kept: closing by accident must not start the order over.
    if (!next) setPlaced(null)
  }

  const empty = async () => {
    const ok = await confirm({
      title: 'Empty this order?',
      description: 'All dishes picked so far are removed.',
      tone: 'destructive',
      confirmLabel: 'Empty order',
    })
    if (!ok) return
    cart.clear()
    draft.reset()
    change(false)
  }

  return (
    <Sheet open={open} onOpenChange={change}>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        {placed ? (
          <OrderSent order={placed} onAgain={() => change(false)} />
        ) : cart.lines.length === 0 ? (
          <>
            <SheetHead title="Your order" description="Nothing picked yet." />
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center text-sm text-muted-foreground">
              <ShoppingBag className="size-8" />
              Tap a dish on the menu to add it.
              <Button variant="outline" onClick={() => change(false)}>
                <ArrowLeft /> Back to the menu
              </Button>
            </div>
          </>
        ) : step === 'checkout' ? (
          <Checkout
            cart={cart}
            currency={currency}
            draft={draft}
            keyFor={keyFor}
            onBack={() => setStep('dishes')}
            onPlaced={(order) => {
              setPlaced(order)
              cart.clear()
              draft.reset()
            }}
          />
        ) : (
          <div className={STEP}>
            <SheetHead
              title="Your order"
              description={`${cart.count} ${cart.count === 1 ? 'dish' : 'dishes'}`}
            />
            <div className="min-h-0 flex-1 overflow-y-auto px-6">
              <CartLines cart={cart} currency={currency} noteMax={500} onChooseAgain={onChooseAgain} />
              <Button
                variant="ghost"
                size="sm"
                className="mb-4 text-destructive hover:text-destructive"
                onClick={() => void empty()}
              >
                Empty order
              </Button>
            </div>
            <div className="space-y-3 border-t px-6 py-4">
              <div className="flex items-baseline justify-between">
                <span className="text-muted-foreground">Total</span>
                <span className="font-display text-2xl font-semibold tabular-nums">
                  {formatCents(cart.totalCents, currency)}
                </span>
              </div>
              <Button className="h-12 w-full rounded-full text-base" disabled={cart.hasProblem} onClick={() => setStep('checkout')}>
                {cart.hasProblem ? 'Fix the marked dishes first' : <>Continue <ArrowRight /></>}
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
