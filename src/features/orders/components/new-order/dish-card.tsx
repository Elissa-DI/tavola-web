import { Plus, Trash2 } from 'lucide-react'

import { DishPhoto } from '@/features/menu/components/dish-photo'
import type { MenuItem } from '@/features/menu/interfaces'
import { cn } from '@/lib/utils'
import { formatCents } from '../../lib/format'

interface DishCardProps {
  item: MenuItem
  inCart: number
  busy: boolean
  onPick: (item: MenuItem) => void
  onRemove: (item: MenuItem) => void
}

/** A dish as one big tap target. On a phone the photo sits beside the text. */
export function DishCard({ item, inCart, busy, onPick, onRemove }: DishCardProps) {
  return (
    <div className="relative">
    <button
      type="button"
      disabled={!item.available || busy}
      onClick={() => onPick(item)}
      aria-label={`Add ${item.name}, ${formatCents(item.price_cents, item.currency)}${inCart ? `, ${inCart} in the order` : ''}`}
      className={cn(
        'group relative flex w-full overflow-hidden rounded-xl border bg-card text-left transition-[border-color,box-shadow,transform] duration-200 motion-reduce:transition-none sm:h-full sm:flex-col',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        item.available
          ? 'hover:border-primary/40 hover:shadow-md active:scale-[0.98] motion-reduce:active:scale-100'
          : 'cursor-not-allowed',
        inCart > 0 && 'border-primary',
      )}
    >
      <DishPhoto
        src={item.image_url}
        className={cn(
          'h-24 w-24 shrink-0 self-stretch sm:aspect-[16/10] sm:h-auto sm:w-full',
          !item.available && 'opacity-50 grayscale',
        )}
      />
      <span className="flex min-w-0 flex-1 flex-col gap-1 p-3 pr-14 sm:p-4 sm:pr-4">
        <span className="line-clamp-2 font-display text-base font-semibold leading-snug">
          {item.name}
        </span>
        {item.description && (
          <span className="line-clamp-1 text-sm text-muted-foreground sm:line-clamp-2">
            {item.description}
          </span>
        )}
        <span className="mt-auto pt-1 font-semibold tabular-nums text-primary">
          {item.available ? (
            formatCents(item.price_cents, item.currency)
          ) : (
            <span className="text-sm font-medium text-muted-foreground">Not available now</span>
          )}
        </span>
      </span>
      {item.available && (
        <span
          key={inCart}
          className={cn(
            'absolute bottom-3 right-3 flex size-9 items-center justify-center rounded-full font-semibold tabular-nums motion-safe:animate-in motion-safe:zoom-in-75',
            inCart > 0
              ? 'bg-primary text-primary-foreground'
              : 'bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground',
          )}
        >
          {inCart > 0 ? inCart : <Plus className="size-5" />}
        </span>
      )}
    </button>
      {/* Beside the card's own button, never inside it. */}
      {inCart > 0 && (
        <button
          type="button"
          onClick={() => onRemove(item)}
          aria-label={`Remove ${item.name} from the order`}
          title="Remove from the order"
          className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full border bg-card text-destructive shadow-sm transition-colors hover:bg-destructive hover:text-destructive-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:animate-in motion-safe:zoom-in-75"
        >
          <Trash2 className="size-4" />
        </button>
      )}
    </div>
  )
}
