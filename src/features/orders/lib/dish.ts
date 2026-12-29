import type { MenuModifierGroup, MenuVariant } from '@/features/menu/interfaces'
import type { CartLine } from '../schemas/order.schema'
import { newId } from './ids'

/** The parts of a dish both the staff menu and the guest menu carry. */
export interface OrderableDish {
  id: string
  name: string
  price_cents: number
  currency: string
  image_url: string
  station_id?: string | null
  variants?: MenuVariant[]
  modifier_groups?: MenuModifierGroup[]
}

export const groupsOf = (dish: OrderableDish) =>
  (dish.modifier_groups ?? []).filter((g) => (g.modifiers ?? []).length > 0)

/** True when a dish cannot go in the cart without a decision being offered. */
export const hasOptions = (dish: OrderableDish) =>
  (dish.variants ?? []).length > 0 || groupsOf(dish).length > 0

/** One of a dish with nothing chosen. */
export function plainLine(dish: OrderableDish): CartLine {
  return {
    uid: newId(),
    menu_item_id: dish.id,
    name: dish.name,
    unit_price_cents: dish.price_cents,
    modifiers: [],
    quantity: 1,
    notes: '',
    image_url: dish.image_url,
    station_id: dish.station_id,
  }
}
