/**
 * Public guest DTOs, mirrored field-for-field (snake_case) from
 * internal/service/public_menu_service.go and public_order_service.go.
 */
import type { MenuItem } from '@/features/menu/interfaces'
import type { CreateOrderPayload, ServeTiming } from '@/features/orders/interfaces'
import type { PayTiming } from '@/features/venue-settings'

export type { MenuModifierGroup as GuestModifierGroup } from '@/features/menu/interfaces'

/** A dish as guests see it: no staff-only fields. */
export type GuestMenuItem = Pick<
  MenuItem,
  | 'id'
  | 'name'
  | 'description'
  | 'price_cents'
  | 'currency'
  | 'dietary_tags'
  | 'allergens'
  | 'image_url'
  | 'prep_minutes'
  | 'available'
  | 'variants'
  | 'modifier_groups'
>

export interface GuestMenuCategory {
  id: string
  name: string
  description: string
  items: GuestMenuItem[]
}

/** GET /public/venues/:slug/menu */
export interface GuestMenu {
  venue_name: string
  pay_timing: PayTiming
  categories: GuestMenuCategory[]
}

export type GuestTableKind = 'table' | 'room'

export type GuestTableState =
  | 'available'
  | 'booked'
  | 'seated'
  | 'ordering'
  | 'bill_requested'
  | 'out_of_service'

/** GET /public/venues/:slug/tables/:code */
export interface GuestTable {
  venue_slug: string
  venue_name: string
  label: string
  kind: GuestTableKind
  zone: string
  state: GuestTableState
}

/** POST /public/venues/:slug/tables/:code/call-waiter */
export interface CallWaiterResult {
  /** False when no waiter was on shift to receive the alert. */
  waiter_notified: boolean
  message: string
}

/** POST /public/venues/:slug/tables/:code/orders */
export interface GuestOrderPayload {
  guest_name: string
  guest_phone?: string
  notes?: string
  drinks_timing: ServeTiming
  client_key: string
  lines: CreateOrderPayload['lines']
}

export type TrackedStatus =
  | 'received'
  | 'preparing'
  | 'ready'
  | 'on_the_way'
  | 'served'
  | 'cancelled'

export interface TrackedPart {
  name: string
  status: TrackedStatus
  items: {
    name: string
    variant_name?: string
    quantity: number
    modifiers: string[]
    notes?: string
    line_total_cents: number
  }[]
}

/** GET /public/venues/:slug/orders/:token */
export interface TrackedOrder {
  token: string
  code: string
  status: string
  venue_name: string
  table_label: string
  guest_name: string
  notes: string
  currency: string
  subtotal_cents: number
  drinks_timing: ServeTiming
  placed_at: string
  parts: TrackedPart[]
  /** Nothing is prepared until the guest has paid. */
  awaiting_payment: boolean
  mobile_link: string
}
