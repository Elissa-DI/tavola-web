import type { OrderItem } from '../interfaces'

/** Quantity, dish, variant, chosen options and note: what the kitchen must see. */
export function ItemDetails({ item }: { item: OrderItem }) {
  const options = (item.modifiers ?? []).map((m) => m.name).join(', ')
  return (
    <span className="min-w-0">
      <span className="tabular-nums text-muted-foreground">{item.quantity}× </span>
      {item.name}
      {item.variant_name ? ` · ${item.variant_name}` : ''}
      {options && <span className="block text-xs text-muted-foreground">+ {options}</span>}
      {item.notes && (
        <span className="block text-xs italic text-muted-foreground">“{item.notes}”</span>
      )}
    </span>
  )
}
