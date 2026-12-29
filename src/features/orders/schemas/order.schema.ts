import { z } from 'zod'

/** Mirrors cleanPhone on the backend: 7 to 15 digits, written any usual way. */
export const phoneSchema = z
  .string()
  .trim()
  .max(40)
  .refine(
    (v) => {
      const digits = v.replace(/\D/g, '').length
      return v === '' || (/^\+?[\d\s().-]+$/.test(v) && digits >= 7 && digits <= 15)
    },
    { message: 'Enter a valid phone number, for example +250 788 000 000' },
  )

const drinksTiming = z.enum(['immediate', 'with_order'])

/** What is decided after the dishes: where it goes and when drinks come. */
export const checkoutSchema = z
  .object({
    type: z.enum(['dine_in', 'takeaway']),
    table_id: z.string(),
    guest_name: z.string().trim().max(160),
    guest_phone: phoneSchema,
    notes: z.string().trim().max(1000),
    drinks_timing: drinksTiming,
    /** Counts only where the venue lets guests decide when they pay. */
    pay_first: z.boolean(),
  })
  .refine((v) => v.type !== 'dine_in' || v.table_id.length > 0, {
    message: 'Choose the table',
    path: ['table_id'],
  })

export type CheckoutValues = z.infer<typeof checkoutSchema>

export const checkoutDefaults: CheckoutValues = {
  type: 'dine_in',
  table_id: '',
  guest_name: '',
  guest_phone: '',
  notes: '',
  drinks_timing: 'immediate',
  pay_first: false,
}

export const guestCheckoutSchema = z.object({
  guest_name: z.string().trim().min(1, 'Tell us your name').max(80),
  guest_phone: phoneSchema,
  notes: z.string().trim().max(300),
  drinks_timing: drinksTiming,
})

export type GuestCheckoutValues = z.infer<typeof guestCheckoutSchema>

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
  image_url?: string
  /** Where it is prepared, when known: mixed orders ask about drinks timing. */
  station_id?: string | null
  /** Set when the server refused this line; the rest of the cart stays. */
  problem?: { code: 'unavailable' | 'choose_again'; message: string }
}

/** Line estimate = (unit + modifiers) × qty — mirrors the backend's snapshotLine. */
export function lineEstimateCents(line: CartLine): number {
  const mods = line.modifiers.reduce((sum, m) => sum + m.price_cents, 0)
  return Math.max(0, line.unit_price_cents + mods) * line.quantity
}
