import { useEffect, useMemo, useState } from 'react'
import { Minus, Plus } from 'lucide-react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { useMenuItem } from '@/features/menu'
import { getApiErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import type { CartLine } from '../schemas/order.schema'
import { formatCents } from '../lib/format'

interface AddLineDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  itemId: string | null
  currency: string
  onAdd: (line: CartLine) => void
}

/** Resolves an item's variants + modifier groups, enforces selection bounds,
 *  and hands back a snapshotted cart line (prices captured for the estimate). */
export function AddLineDialog({
  open,
  onOpenChange,
  itemId,
  currency,
  onAdd,
}: AddLineDialogProps) {
  const itemQuery = useMenuItem(open ? itemId ?? undefined : undefined)
  const item = itemQuery.data

  const [variantId, setVariantId] = useState('')
  const [selected, setSelected] = useState<Record<string, boolean>>({})
  const [quantity, setQuantity] = useState(1)
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (!open) return
    setVariantId('')
    setSelected({})
    setQuantity(1)
    setNotes('')
  }, [open, itemId])

  const variants = useMemo(() => item?.variants ?? [], [item])
  const groups = useMemo(() => item?.modifier_groups ?? [], [item])

  const unitPrice = useMemo(() => {
    if (variantId) {
      const v = variants.find((x) => x.id === variantId)
      if (v) return v.price_cents
    }
    return item?.price_cents ?? 0
  }, [variantId, variants, item])

  const chosenModifiers = useMemo(() => {
    const out: { id: string; name: string; price_cents: number }[] = []
    for (const g of groups) {
      for (const m of g.modifiers ?? []) {
        if (selected[m.id]) out.push({ id: m.id, name: m.name, price_cents: m.price_cents })
      }
    }
    return out
  }, [groups, selected])

  // Per-group validation mirrors the backend's snapshotModifiers bounds.
  const groupError = useMemo(() => {
    for (const g of groups) {
      const count = (g.modifiers ?? []).filter((m) => selected[m.id]).length
      if (g.required && count < 1) return `${g.name}: choose at least one`
      if (count < g.min_select) return `${g.name}: choose at least ${g.min_select}`
      if (g.max_select > 0 && count > g.max_select)
        return `${g.name}: choose at most ${g.max_select}`
    }
    return null
  }, [groups, selected])

  const estimate =
    (unitPrice + chosenModifiers.reduce((s, m) => s + m.price_cents, 0)) * quantity

  const add = () => {
    if (!item) return
    const variant = variants.find((v) => v.id === variantId)
    onAdd({
      uid:
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `${item.id}-${Date.now()}`,
      menu_item_id: item.id,
      name: item.name,
      variant_id: variant?.id,
      variant_name: variant?.name,
      unit_price_cents: unitPrice,
      modifiers: chosenModifiers,
      quantity,
      notes: notes.trim(),
    })
    onOpenChange(false)
  }

  const toggleMod = (group: (typeof groups)[number], id: string, checked: boolean) =>
    setSelected((prev) => {
      const next = { ...prev }
      // Pick-one groups: choosing an option replaces the previous one.
      if (checked && group.max_select === 1) {
        for (const m of group.modifiers ?? []) next[m.id] = false
      }
      next[id] = checked
      return next
    })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{item ? `Add ${item.name}` : 'Add dish'}</DialogTitle>
          <DialogDescription>Choose options, then add to the order.</DialogDescription>
        </DialogHeader>

        {itemQuery.isError ? (
          <p className="text-sm text-destructive">
            {getApiErrorMessage(itemQuery.error, 'Could not load this dish')}
          </p>
        ) : itemQuery.isLoading || !item ? (
          <div className="space-y-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <div className="space-y-5">
            {variants.length > 0 && (
              <div className="space-y-2">
                <Label>Variant</Label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setVariantId('')}
                    className={cn(
                      'rounded-lg border px-3 py-1.5 text-sm',
                      variantId === '' ? 'border-primary bg-primary/10 text-primary' : 'border-border',
                    )}
                  >
                    Standard · {formatCents(item.price_cents, currency)}
                  </button>
                  {variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVariantId(v.id)}
                      className={cn(
                        'rounded-lg border px-3 py-1.5 text-sm',
                        variantId === v.id
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border',
                      )}
                    >
                      {v.name} · {formatCents(v.price_cents, currency)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {groups.map((g) => (
              <div key={g.id} className="space-y-2">
                <Label className="flex items-center gap-2">
                  {g.name}
                  <span className="text-xs font-normal text-muted-foreground">
                    {g.required ? 'required' : 'optional'}
                    {g.max_select > 0 ? ` · max ${g.max_select}` : ''}
                  </span>
                </Label>
                <div className="space-y-2 rounded-lg border border-border p-3">
                  {(g.modifiers ?? []).map((m) => (
                    <label
                      key={m.id}
                      className="flex cursor-pointer items-center justify-between gap-2 text-sm"
                    >
                      <span className="flex items-center gap-2">
                        <Checkbox
                          checked={!!selected[m.id]}
                          onCheckedChange={(c) => toggleMod(g, m.id, c === true)}
                        />
                        {m.name}
                      </span>
                      <span className="text-muted-foreground">
                        {m.price_cents ? `+ ${formatCents(m.price_cents, currency)}` : 'Free'}
                      </span>
                    </label>
                  ))}
                  {(g.modifiers ?? []).length === 0 && (
                    <p className="text-sm text-muted-foreground">No options.</p>
                  )}
                </div>
              </div>
            ))}

            <div className="space-y-2">
              <Label>Line notes</Label>
              <Textarea
                rows={2}
                placeholder="No onions, allergy, …"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={500}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>Quantity</Label>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  aria-label="Decrease"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-8 text-center tabular-nums">{quantity}</span>
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  aria-label="Increase"
                  onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {groupError && <p className="text-sm text-destructive">{groupError}</p>}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={add} disabled={!item || !!groupError}>
            Add · {formatCents(estimate, currency)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
