import { useState } from 'react'
import { CircleAlert, ListRestart, NotebookPen, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DishPhoto } from '@/features/menu/components/dish-photo'
import type { Cart } from '../hooks/use-cart'
import { useRemoveDish } from '../hooks/use-remove-dish'
import { formatCents } from '../lib/format'
import { type CartLine, lineEstimateCents } from '../schemas/order.schema'
import { QuantityStepper } from './quantity-stepper'

interface CartLinesProps {
  cart: Cart
  currency: string
  noteMax: number
  /** Opens the choices of a refused line again. */
  onChooseAgain: (line: CartLine) => void
}

function Line({ line, cart, currency, noteMax, onChooseAgain }: CartLinesProps & { line: CartLine }) {
  const [noting, setNoting] = useState(false)
  const remove = useRemoveDish(cart)
  const extras = [line.variant_name, ...line.modifiers.map((m) => m.name)].filter(Boolean)
  return (
    <li className="flex gap-3 py-4 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-right-4">
      <DishPhoto
        src={line.image_url ?? ''}
        className="size-14 shrink-0 rounded-lg"
        iconClassName="h-5 w-5"
      />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="break-words font-medium leading-snug">{line.name}</p>
            {extras.length > 0 && (
              <p className="break-words text-sm text-muted-foreground">{extras.join(', ')}</p>
            )}
          </div>
          <span className="flex shrink-0 items-center gap-1">
            <span className="font-medium tabular-nums">
              {formatCents(lineEstimateCents(line), currency)}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="-my-2 -mr-2 size-10 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              aria-label={`Remove ${line.name}`}
              title="Remove"
              onClick={() => remove([line])}
            >
              <Trash2 />
            </Button>
          </span>
        </div>
        {line.problem && (
          <div role="alert" className="space-y-2 rounded-lg bg-destructive/10 p-3 text-sm">
            <p className="flex items-start gap-2 font-medium text-destructive dark:text-foreground">
              <CircleAlert className="mt-0.5 size-4 shrink-0" />
              <span className="min-w-0 break-words">{line.problem.message}</span>
            </p>
            {line.problem.code === 'choose_again' ? (
              <Button type="button" variant="outline" className="h-10 w-full" onClick={() => onChooseAgain(line)}>
                <ListRestart /> Choose again
              </Button>
            ) : (
              <Button type="button" variant="outline" className="h-10 w-full" onClick={() => remove([line])}>
                <Trash2 /> Remove it
              </Button>
            )}
          </div>
        )}
        <div className="flex items-center justify-between gap-3">
          {noting ? (
            <Input
              autoFocus
              value={line.notes}
              // Saved while typing, so closing the sheet loses nothing.
              onChange={(e) => cart.setNotes(line.uid, e.target.value)}
              maxLength={noteMax}
              placeholder="No onions, allergy…"
              aria-label={`Note for ${line.name}`}
              onBlur={(e) => {
                cart.setNotes(line.uid, e.target.value.trim())
                setNoting(false)
              }}
              onKeyDown={(e) => {
                if (e.key !== 'Enter') return
                e.preventDefault()
                e.currentTarget.blur()
              }}
            />
          ) : (
            <button
              type="button"
              onClick={() => setNoting(true)}
              className="flex min-h-10 min-w-0 items-center gap-1.5 rounded-md text-left text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <NotebookPen className="size-4 shrink-0" />
              <span className="line-clamp-2">{line.notes || 'Add a note'}</span>
            </button>
          )}
          <QuantityStepper
            value={line.quantity}
            onChange={(q) => cart.setQuantity(line.uid, q)}
            label={line.name}
          />
        </div>
      </div>
    </li>
  )
}

/** The dishes of a cart, shared by the staff and the guest order. */
export function CartLines(props: CartLinesProps) {
  return (
    <ul className="divide-y">
      {props.cart.lines.map((line) => (
        <Line key={line.uid} line={line} {...props} />
      ))}
    </ul>
  )
}
