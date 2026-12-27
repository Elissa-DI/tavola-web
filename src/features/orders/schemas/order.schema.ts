import { z } from 'zod'

/** The order "header" captured alongside the cart lines on the New Order page. */
export const orderMetaSchema = z
  .object({
    type: z.enum(['dine_in', 'takeaway', 'remote']),
    table_id: z.string(),
    guest_name: z.string().max(160),
    guest_phone: z.string().max(40),
    notes: z.string().max(1000),
  })
  .refine((v) => v.type !== 'dine_in' || v.table_id.length > 0, {
    message: 'Dine-in orders need a table',
    path: ['table_id'],
  })

export type OrderMetaValues = z.infer<typeof orderMetaSchema>

export const orderMetaDefaults: OrderMetaValues = {
  type: 'dine_in',
  table_id: '',
  guest_name: '',
  guest_phone: '',
  notes: '',
}

/** A fully-resolved cart line held in local state (prices snapshotted for the estimate). */
export interface CartLine {
  uid: string
  menu_item_id: string
  name: string
  variant_id?: string
  variant_name?: string
  unit_price_cents: number
  modifiers: { id: string; name: string; price_cents: number }[]
  quantity: number
  notes: string
}

/** Line estimate = (unit + modifiers) × qty — mirrors the backend's snapshotLine. */
export function lineEstimateCents(line: CartLine): number {
  const mods = line.modifiers.reduce((sum, m) => sum + m.price_cents, 0)
  return (line.unit_price_cents + mods) * line.quantity
}
