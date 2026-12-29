import type { ReactNode } from 'react'

import { SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { formatCents } from '@/features/menu/lib/money'
import { cn } from '@/lib/utils'
import { DishOptions } from '@/features/orders/components/dish-options'
import type { CartLine } from '@/features/orders/schemas/order.schema'
import type { GuestMenuItem } from '../interfaces'
import { SAFE_BOTTOM } from '../lib/layout'
import { modifierRule, priceOf } from '../lib/menu'
import { allergensOf, dietsOf, type MenuTag } from '@/lib/menu-tags'
import { DishImage } from './dish-image'
import { GuestSheet } from './guest-sheet'
import { PriceLine } from './price-line'

function Group({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h3 className="text-lg font-medium">{title}</h3>
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      <div className="mt-2">{children}</div>
    </section>
  )
}

function TagList({ tags }: { tags: MenuTag[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2">
      {tags.map(({ key, label, icon: Icon }) => (
        <li key={key} className="flex items-center gap-1.5">
          <Icon className="size-5 text-primary" aria-hidden="true" />
          {label}
        </li>
      ))}
    </ul>
  )
}

/** Photo, name, price, story and dietary tags. */
function DishIntro({ item }: { item: GuestMenuItem }) {
  const price = priceOf(item)
  const diets = dietsOf(item)
  return (
    <>
      <DishImage src={item.image_url} alt={item.name} className="aspect-[16/10] w-full" />
      <div className="px-6 pt-6">
        <SheetTitle className="text-balance break-words pr-12 text-2xl font-medium leading-tight">
          {item.name}
        </SheetTitle>
        <p className="mt-1 text-lg tabular-nums text-primary">
          {price.from && 'from '}
          {price.text}
        </p>
        {!item.available && <p className="mt-2 font-medium">Not available at the moment</p>}
        <SheetDescription
          className={cn(
            'mt-3 whitespace-pre-line text-base leading-relaxed text-foreground',
            !item.description && 'sr-only',
          )}
        >
          {item.description || 'Price, options and allergens for this dish.'}
        </SheetDescription>
        {diets.length > 0 && (
          <div className="mt-5">
            <TagList tags={diets} />
          </div>
        )}
      </div>
    </>
  )
}

function Allergens({ item }: { item: GuestMenuItem }) {
  const allergens = allergensOf(item)
  return (
    <Group title="Allergens">
      {allergens.length > 0 && <TagList tags={allergens} />}
      <p className={cn('text-muted-foreground', allergens.length > 0 && 'mt-3')}>
        {allergens.length > 0
          ? 'If you have an allergy, tell your waiter before you order.'
          : 'None are listed for this dish. If you have an allergy, ask your waiter before you order.'}
      </p>
    </Group>
  )
}

/** The dish for reading only: no table, or it is sold out. */
function DishDetails({ item }: { item: GuestMenuItem }) {
  const variants = item.variants ?? []
  const groups = (item.modifier_groups ?? []).filter((g) => (g.modifiers ?? []).length > 0)
  const money = (cents: number) => formatCents(cents, item.currency)

  return (
    <div
      role="group"
      aria-label="Dish details"
      // Focusable so a keyboard can scroll a long dish.
      tabIndex={0}
      className="overflow-y-auto overscroll-contain outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
    >
      <DishIntro item={item} />
      <div className={cn('px-6', SAFE_BOTTOM)}>
        {variants.length > 0 && (
          <Group title="Served as">
            <ul className="space-y-2">
              {variants.map((variant) => (
                <li key={variant.id}>
                  <PriceLine name={variant.name} price={money(variant.price_cents)} />
                </li>
              ))}
            </ul>
          </Group>
        )}

        {groups.map((group) => (
          <Group key={group.id} title={group.name} hint={modifierRule(group)}>
            <ul className="space-y-2">
              {(group.modifiers ?? []).map((modifier) => (
                <li key={modifier.id}>
                  <PriceLine
                    name={modifier.name}
                    price={
                      modifier.price_cents === 0 ? (
                        <span className="text-muted-foreground">no extra charge</span>
                      ) : (
                        `${modifier.price_cents > 0 ? '+' : ''}${money(modifier.price_cents)}`
                      )
                    }
                  />
                </li>
              ))}
            </ul>
          </Group>
        ))}

        {(variants.length > 0 || groups.length > 0) && (
          <p className="mt-6 text-muted-foreground">
            Tell your waiter which you’d like when you order.
          </p>
        )}

        <Allergens item={item} />
      </div>
    </div>
  )
}

interface DishSheetProps {
  /** Kept while the sheet closes, so its content does not vanish mid-slide. */
  item: GuestMenuItem | null
  open: boolean
  onClose: () => void
  /** Present when the guest can order from here. */
  onAdd?: (line: CartLine) => void
  /** The cart line whose choices are made again. */
  repairing?: CartLine | null
}

export function DishSheet({ item, open, onClose, onAdd, repairing }: DishSheetProps) {
  return (
    <GuestSheet open={open} onOpenChange={(next) => !next && onClose()}>
      {item &&
        (onAdd && item.available ? (
          <DishOptions
            key={repairing?.uid ?? item.id}
            dish={item}
            allowStandard={false}
            noteMax={200}
            notePlaceholder="No onions, sauce on the side…"
            initial={repairing ?? undefined}
            footerClassName={SAFE_BOTTOM}
            onAdd={onAdd}
          >
            <DishIntro item={item} />
            <div className="px-6">
              <Allergens item={item} />
            </div>
          </DishOptions>
        ) : (
          <DishDetails item={item} />
        ))}
    </GuestSheet>
  )
}
