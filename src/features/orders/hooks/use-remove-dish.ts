import { useCallback } from 'react'
import { toast } from 'sonner'

import type { CartLine } from '../schemas/order.schema'
import type { Cart } from './use-cart'

/** Takes lines out of the cart in one tap, with a way back. */
export function useRemoveDish(cart: Cart) {
  const { remove, restore } = cart
  return useCallback(
    (lines: CartLine[]) => {
      if (lines.length === 0) return
      remove(lines.map((l) => l.uid))
      toast(`${lines[0].name} removed`, {
        // The order's main button sits at the bottom, under the usual toasts.
        position: 'top-center',
        action: { label: 'Undo', onClick: () => restore(lines) },
      })
    },
    [remove, restore],
  )
}
