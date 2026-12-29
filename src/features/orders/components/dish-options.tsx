import { type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { Check, ShoppingBag } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import type { MenuModifierGroup } from '@/features/menu/interfaces'
import { cn } from '@/lib/utils'
import { formatCents } from '../lib/format'
import { groupsOf, type OrderableDish, plainLine } from '../lib/dish'
import { type CartLine, lineEstimateCents } from '../schemas/order.schema'
import { QuantityStepper } from './quantity-stepper'

/** Selection rules in words. A max of 0 means no limit. */
function ruleOf(group: MenuModifierGroup) {
  const min = Math.max(group.min_select, group.required ? 1 : 0)
  const max = group.max_select
  const text =
    min === 0
      ? max === 1
        ? 'Optional, pick one'
        : max > 0
          ? `Optional, up to ${max}`
          : 'Optional'
      : max === min
        ? `Pick ${min}`
        : max > 0
          ? `Pick ${min} to ${max}`
          : `Pick at least ${min}`
  return { min, max, text }
}

function OptionRow({
  on,
  single,
  name,
  price,
  onSelect,
}: {
  on: boolean
  single: boolean
  name: string
  price: string
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      role={single ? 'radio' : 'checkbox'}
      aria-checked={on}
      onClick={onSelect}
      className={cn(
        'flex min-h-12 w-full items-center gap-3 rounded-xl border px-4 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        on ? 'border-primary bg-primary/10' : 'bg-card hover:border-primary/40',
      )}
    >
      <span
        className={cn(
          'flex size-5 shrink-0 items-center justify-center border transition-colors',
          single ? 'rounded-full' : 'rounded-md',
          on ? 'border-primary bg-primary text-primary-foreground' : 'border-input',
        )}
      >
        {on && <Check className="size-3.5" strokeWidth={3} />}
      </span>
      <span className="min-w-0 flex-1 break-words font-medium">{name}</span>
      <span className="shrink-0 text-sm tabular-nums text-muted-foreground">{price}</span>
    </button>
  )
}

/** Choices made so far, so a sheet closed by accident reopens as it was. */
export interface DishDraft {
  variantId: string
  picked: string[]
  quantity: number
  notes: string
}

interface DishOptionsProps {
  dish: OrderableDish
  /** Staff may sell a dish with sizes at its base price; guests pick a size. */
  allowStandard: boolean
  onAdd: (line: CartLine) => void
  notePlaceholder: string
  noteMax: number
  /** Photo, name and description, above the choices. */
  children: ReactNode
  footerClassName?: string
  /** Carried over when the options of a cart line are chosen again. */
  initial?: { quantity: number; notes: string }
  draft?: DishDraft
  onDraft?: (draft: DishDraft) => void
}

/** Size, extras, note and quantity for one dish. Key it by dish id. */
export function DishOptions({
  dish,
  allowStandard,
  onAdd,
  notePlaceholder,
  noteMax,
  children,
  footerClassName,
  initial,
  draft,
  onDraft,
}: DishOptionsProps) {
  const noteId = useId()
  const variants = dish.variants ?? []
  const groups = groupsOf(dish)
  const [variantId, setVariantId] = useState(draft?.variantId ?? '')
  const [picked, setPicked] = useState<string[]>(draft?.picked ?? [])
  const [quantity, setQuantity] = useState(draft?.quantity ?? initial?.quantity ?? 1)
  const [notes, setNotes] = useState(draft?.notes ?? initial?.notes ?? '')
  const [tried, setTried] = useState(false)

  const keep = useRef(onDraft)
  keep.current = onDraft
  useEffect(() => {
    keep.current?.({ variantId, picked, quantity, notes })
  }, [variantId, picked, quantity, notes])

  const money = (cents: number) => formatCents(cents, dish.currency)
  const variant = variants.find((v) => v.id === variantId)
  const line: CartLine = {
    ...plainLine(dish),
    variant_id: variant?.id,
    variant_name: variant?.name,
    unit_price_cents: variant?.price_cents ?? dish.price_cents,
    modifiers: groups
      .flatMap((g) => g.modifiers ?? [])
      .filter((m) => picked.includes(m.id))
      .map(({ id, name, price_cents }) => ({ id, name, price_cents })),
    quantity,
    notes: notes.trim(),
  }

  const variantMissing = variants.length > 0 && !allowStandard && !variant
  const countIn = (g: MenuModifierGroup) =>
    (g.modifiers ?? []).filter((m) => picked.includes(m.id)).length
  const tooFew = (g: MenuModifierGroup) => countIn(g) < ruleOf(g).min
  const valid = !variantMissing && !groups.some(tooFew)

  const toggle = (group: MenuModifierGroup, id: string) =>
    setPicked((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id)
      const inGroup = (group.modifiers ?? []).map((m) => m.id)
      // Pick-one groups swap; a full group ignores further taps.
      if (group.max_select === 1) return [...prev.filter((x) => !inGroup.includes(x)), id]
      if (group.max_select > 0 && prev.filter((x) => inGroup.includes(x)).length >= group.max_select) {
        return prev
      }
      return [...prev, id]
    })

  return (
    <form
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        if (valid) onAdd(line)
        else setTried(true)
      }}
    >
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {children}
        <div className="space-y-6 px-6 pb-6 pt-5">
          {variants.length > 0 && (
            <fieldset className="space-y-2" role="radiogroup">
              <legend className="mb-2 font-display text-lg font-medium">Choose one</legend>
              {allowStandard && (
                <OptionRow
                  single
                  on={!variantId}
                  name="Standard"
                  price={money(dish.price_cents)}
                  onSelect={() => setVariantId('')}
                />
              )}
              {variants.map((v) => (
                <OptionRow
                  key={v.id}
                  single
                  on={variantId === v.id}
                  name={v.name}
                  price={money(v.price_cents)}
                  onSelect={() => setVariantId(v.id)}
                />
              ))}
              {tried && variantMissing && (
                <p role="alert" className="text-sm font-medium text-destructive">
                  Pick one to continue.
                </p>
              )}
            </fieldset>
          )}

          {groups.map((group) => {
            const rule = ruleOf(group)
            return (
              <fieldset key={group.id} className="space-y-2">
                <legend className="font-display text-lg font-medium">{group.name}</legend>
                <p className="text-sm text-muted-foreground">{rule.text}</p>
                {(group.modifiers ?? []).map((m) => (
                  <OptionRow
                    key={m.id}
                    single={rule.max === 1}
                    on={picked.includes(m.id)}
                    name={m.name}
                    price={
                      m.price_cents === 0
                        ? 'No extra charge'
                        : `${m.price_cents > 0 ? '+' : ''}${money(m.price_cents)}`
                    }
                    onSelect={() => toggle(group, m.id)}
                  />
                ))}
                {tried && tooFew(group) && (
                  <p role="alert" className="text-sm font-medium text-destructive">
                    Pick at least {rule.min}.
                  </p>
                )}
              </fieldset>
            )
          })}

          <div className="space-y-2">
            <label htmlFor={noteId} className="text-sm font-medium">
              Note for the kitchen
            </label>
            <Textarea
              id={noteId}
              rows={2}
              maxLength={noteMax}
              placeholder={notePlaceholder}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="resize-none"
            />
          </div>
        </div>
      </div>

      <div className={cn('flex items-center gap-3 border-t bg-background px-6 py-4', footerClassName)}>
        <QuantityStepper size="lg" value={quantity} onChange={setQuantity} label={dish.name} />
        <Button type="submit" className="h-12 min-w-0 flex-1 rounded-full text-base">
          <ShoppingBag /> {initial ? 'Update' : 'Add'}
          <span className="tabular-nums">{money(lineEstimateCents(line))}</span>
        </Button>
      </div>
    </form>
  )
}
