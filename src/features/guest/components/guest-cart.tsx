import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { zodResolver } from '@hookform/resolvers/zod'
import { Send, ShoppingBag, Wine } from 'lucide-react'
import { useForm } from 'react-hook-form'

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
import { SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { formatCents } from '@/features/menu/lib/money'
import { CartLines } from '@/features/orders/components/cart-lines'
import { ChoiceCards } from '@/features/orders/components/choice-cards'
import type { Cart } from '@/features/orders/hooks/use-cart'
import { refusedLines } from '@/features/orders/lib/refused-lines'
import { DRINKS_OPTIONS } from '@/features/orders/lib/status'
import {
  type CartLine,
  guestCheckoutSchema,
  type GuestCheckoutValues,
} from '@/features/orders/schemas/order.schema'
import type { PayTiming } from '@/features/venue-settings'
import { getApiErrorMessage, statusOf } from '@/lib/api-error'
import { queryKeys } from '@/lib/query-keys'
import { cn } from '@/lib/utils'
import { usePlaceGuestOrder } from '../hooks/use-guest'
import { SAFE_BOTTOM } from '../lib/layout'
import { readMyOrders, rememberOrder } from '../lib/my-orders'

/** What to tell the guest when an order does not go through. */
function describeFailure(error: unknown): string {
  const status = statusOf(error)
  if (status === 429) return 'A lot of orders came from this table just now. Wait a minute and try again.'
  if (status === 404) return 'This table’s code is no longer active. Please order with a member of staff.'
  if (status !== undefined && status < 500) {
    return getApiErrorMessage(error, 'Your order didn’t go through. Please try again.')
  }
  return 'We couldn’t confirm your order. Try again: it won’t be sent twice.'
}

/** Opens the order. Sits beside the call button once something is picked. */
export function CartButton({ cart, currency, onOpen }: { cart: Cart; currency: string; onOpen: () => void }) {
  return (
    <Button
      type="button"
      aria-haspopup="dialog"
      onClick={onOpen}
      className="h-14 min-w-0 flex-1 justify-between rounded-full px-4 text-base focus-visible:ring-2 focus-visible:ring-offset-2 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-4 [&_svg]:size-5"
    >
      <span className="flex items-center gap-3">
        <span
          key={cart.count}
          className="flex size-8 items-center justify-center rounded-full bg-primary-foreground font-semibold tabular-nums text-primary motion-safe:animate-in motion-safe:zoom-in-50"
        >
          {cart.count}
        </span>
        Your order
      </span>
      <span className="tabular-nums">{formatCents(cart.totalCents, currency)}</span>
    </Button>
  )
}

/** Said before the guest sends anything. */
const PAY_NOTE: Record<PayTiming, string> = {
  first: 'You pay a member of staff first, then we prepare it.',
  after: 'You pay at the end.',
  any: 'You can pay a member of staff whenever you like.',
}

interface GuestCartProps {
  slug: string
  code: string
  place: string
  payTiming: PayTiming
  cart: Cart
  currency: string
  onChooseAgain: (line: CartLine) => void
  /** Kept by the page: closing the sheet must not make a retry a new order. */
  keyFor: (body: unknown) => string
}

/** The dishes picked, who they are for, and the button that sends them. */
export function GuestCart({ slug, code, place, payTiming, cart, currency, onChooseAgain, keyFor }: GuestCartProps) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const placeOrder = usePlaceGuestOrder(slug, code)
  const [failure, setFailure] = useState('')
  const form = useForm<GuestCheckoutValues>({
    resolver: zodResolver(guestCheckoutSchema),
    defaultValues: {
      guest_name: readMyOrders(slug)[0]?.name ?? '',
      guest_phone: '',
      notes: '',
      drinks_timing: 'immediate',
    },
  })

  const submit = form.handleSubmit(async (v) => {
    if (placeOrder.isPending || cart.hasProblem) return
    setFailure('')
    const body = {
      guest_name: v.guest_name,
      guest_phone: v.guest_phone || undefined,
      notes: v.notes || undefined,
      drinks_timing: v.drinks_timing,
      lines: cart.lines.map((l) => ({
        menu_item_id: l.menu_item_id,
        variant_id: l.variant_id,
        quantity: l.quantity,
        notes: l.notes || undefined,
        modifier_ids: l.modifiers.length > 0 ? l.modifiers.map((m) => m.id) : undefined,
      })),
    }
    try {
      const order = await placeOrder.mutateAsync({ ...body, client_key: keyFor(body) })
      rememberOrder(slug, {
        token: order.token,
        code: order.code,
        table: code,
        name: v.guest_name,
        at: Date.now(),
      })
      cart.clear()
      void navigate({ to: '/v/$slug/o/$token', params: { slug, token: order.token } })
    } catch (error) {
      const refused = refusedLines(error)
      if (refused) {
        cart.flag(refused)
        // The menu on this phone is out of date.
        void queryClient.invalidateQueries({ queryKey: queryKeys.guest.menu(slug) })
        setFailure('Some dishes changed since you picked them. Check the marked ones.')
      } else {
        setFailure(describeFailure(error))
      }
    }
  })

  return (
    <Form {...form}>
      <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col" noValidate>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-6 pt-6">
          <SheetTitle className="pr-12 text-2xl font-medium">Your order</SheetTitle>
          <SheetDescription className="mt-1 text-base">
            We bring it to {place}. {PAY_NOTE[payTiming]}
          </SheetDescription>
          <CartLines cart={cart} currency={currency} noteMax={200} onChooseAgain={onChooseAgain} />

          <div className="mt-4 space-y-5">
            {cart.lines.length > 1 && (
              <FormField
                control={form.control}
                name="drinks_timing"
                render={({ field }) => (
                  <div className="space-y-2">
                    <p className="flex items-center gap-2 text-sm font-medium">
                      <Wine className="size-4" aria-hidden="true" /> If you ordered drinks, when should they come?
                    </p>
                    <ChoiceCards
                      label="When drinks come"
                      value={field.value}
                      onChange={field.onChange}
                      options={DRINKS_OPTIONS}
                    />
                  </div>
                )}
              />
            )}
            <FormField
              control={form.control}
              name="guest_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your name</FormLabel>
                  <FormControl>
                    <Input placeholder="Sam" autoComplete="given-name" maxLength={80} className="h-12 bg-card text-base" {...field} />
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
                    <Input type="tel" placeholder="+250 788 000 000" autoComplete="tel" className="h-12 bg-card text-base" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Note for the whole order (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Bring everything together" maxLength={300} className="h-12 bg-card text-base" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <p className="text-sm text-muted-foreground">
              If you have an allergy, tell a member of staff before you order.
            </p>
          </div>
        </div>
        <div className={cn('border-t bg-background px-6 pt-4', SAFE_BOTTOM)}>
          <p role="alert" className="mb-3 text-destructive empty:hidden dark:text-foreground">
            {failure}
          </p>
          <Button
            type="submit"
            disabled={placeOrder.isPending || cart.hasProblem}
            aria-busy={placeOrder.isPending}
            className="h-14 w-full rounded-full text-base [&_svg]:size-5"
          >
            <Send aria-hidden="true" /> {placeOrder.isPending ? 'Sending…' : 'Place order'}
            <span className="tabular-nums">{formatCents(cart.totalCents, currency)}</span>
          </Button>
        </div>
      </form>
    </Form>
  )
}

export function EmptyGuestCart() {
  return (
    <div className={cn('px-6 pt-14 text-center', SAFE_BOTTOM)}>
      <ShoppingBag className="mx-auto size-8 text-primary" aria-hidden="true" />
      <SheetTitle className="mt-4 text-2xl font-medium">Nothing picked yet</SheetTitle>
      <SheetDescription className="mt-2 text-base">Tap a dish on the menu to add it.</SheetDescription>
    </div>
  )
}
