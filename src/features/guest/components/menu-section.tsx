import { Check, CircleHelp } from 'lucide-react'

import { cn } from '@/lib/utils'
import type { GuestMenuCategory, GuestMenuItem } from '../interfaces'
import { priceOf } from '../lib/menu'
import { allergensOf, dietsOf } from '@/lib/menu-tags'
import { DishImage } from './dish-image'
import { PriceLine } from './price-line'

interface DishRowProps {
  item: GuestMenuItem
  /** Point out dishes with no allergens listed while the guest avoids some. */
  flagUnlisted: boolean
  /** How many the guest has picked already. */
  picked: number
  onOpen: (item: GuestMenuItem) => void
}

function DishRow({ item, flagUnlisted, picked, onOpen }: DishRowProps) {
  const price = priceOf(item)
  const diets = dietsOf(item)
  const unlisted = flagUnlisted && allergensOf(item).length === 0

  return (
    <li className="group relative py-4">
      <PriceLine
        name={
          <h3 className="text-lg font-medium leading-snug">
            {/* The button's ::after covers the row, so all of it is tappable. */}
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => onOpen(item)}
              className={cn(
                'text-left outline-none transition-colors group-hover:text-primary',
                'after:absolute after:-inset-x-3 after:inset-y-0 after:rounded-lg after:transition-colors',
                'active:after:bg-primary/5 focus-visible:after:ring-2 focus-visible:after:ring-ring',
                !item.available && 'text-muted-foreground',
              )}
            >
              {item.name}
            </button>
          </h3>
        }
        price={
          <span className={cn('font-medium', !item.available && 'text-muted-foreground')}>
            {price.from && (
              <span className="text-sm font-normal text-muted-foreground">from </span>
            )}
            {price.text}
          </span>
        }
      />
      <div className="mt-1 flex gap-4">
        <div className="min-w-0 flex-1 space-y-2">
          {picked > 0 && (
            <p className="flex items-center gap-1.5 text-sm font-medium text-primary motion-safe:animate-in motion-safe:fade-in-0">
              <Check className="size-4" aria-hidden="true" /> {picked} in your order
            </p>
          )}
          {!item.available && (
            <p className="text-sm font-medium">Not available at the moment</p>
          )}
          {item.description && (
            <p className="line-clamp-2 max-w-prose text-[0.9375rem] leading-relaxed text-muted-foreground">
              {item.description}
            </p>
          )}
          {(diets.length > 0 || unlisted) && (
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {diets.map(({ key, label, icon: Icon }) => (
                <li key={key} className="flex items-center gap-1.5 text-primary">
                  <Icon className="size-4" aria-hidden="true" />
                  {label}
                </li>
              ))}
              {unlisted && (
                <li className="flex items-center gap-1.5 font-medium">
                  <CircleHelp className="size-4" aria-hidden="true" />
                  No allergens listed, please ask
                </li>
              )}
            </ul>
          )}
        </div>
        <DishImage src={item.image_url} alt="" className="size-20 shrink-0 rounded-md" />
      </div>
    </li>
  )
}

interface MenuSectionProps {
  id: string
  category: GuestMenuCategory
  flagUnlisted: boolean
  quantityOf?: (itemId: string) => number
  onOpen: (item: GuestMenuItem) => void
}

export function MenuSection({ id, category, flagUnlisted, quantityOf, onOpen }: MenuSectionProps) {
  // A couple of dishes look stranded across two columns; keep them together.
  const spread = category.items.length > 3
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-14 pt-12">
      <div className="mx-auto max-w-xl text-center">
        <h2
          id={`${id}-title`}
          tabIndex={-1}
          className="text-balance break-words rounded-sm text-3xl font-medium text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-4xl"
        >
          {category.name}
        </h2>
        {category.description && (
          <p className="mt-2 text-pretty leading-relaxed text-muted-foreground">
            {category.description}
          </p>
        )}
      </div>
      <ul
        className={cn(
          'mt-4',
          spread ? 'md:grid md:grid-cols-2 md:gap-x-14' : 'mx-auto max-w-2xl',
        )}
      >
        {category.items.map((item) => (
          <DishRow
            key={item.id}
            item={item}
            flagUnlisted={flagUnlisted}
            picked={quantityOf?.(item.id) ?? 0}
            onOpen={onOpen}
          />
        ))}
      </ul>
    </section>
  )
}
