import { ShoppingBag } from 'lucide-react'

import { Button } from '@/components/ui/button'
import type { Cart } from '../../hooks/use-cart'
import { formatCents } from '../../lib/format'

/** Opens the order. Always in the same place, quiet until something is picked. */
export function CartButton({ cart, currency, onOpen }: { cart: Cart; currency: string; onOpen: () => void }) {
  const empty = cart.count === 0
  return (
    <Button
      variant={empty ? 'outline' : 'default'}
      aria-haspopup="dialog"
      aria-label={empty ? 'Your order, nothing picked yet' : `Your order, ${cart.count} picked`}
      onClick={onOpen}
      className="ml-auto h-12 shrink-0 gap-3 rounded-full px-4 text-base sm:px-5 [&_svg]:size-5"
    >
      <span className="relative">
        <ShoppingBag />
        {!empty && (
          <span
            key={cart.count}
            className="absolute -right-2.5 -top-2.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary-foreground px-1 text-xs font-semibold tabular-nums text-primary motion-safe:animate-in motion-safe:zoom-in-50"
          >
            {cart.count}
          </span>
        )}
      </span>
      <span className="hidden sm:inline">Your order</span>
      {!empty && <span className="tabular-nums">{formatCents(cart.totalCents, currency)}</span>}
    </Button>
  )
}
