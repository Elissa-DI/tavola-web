/**
 * Public guest DTOs, mirrored field-for-field (snake_case) from the Go backend:
 * internal/service/public_menu_service.go and internal/domain/menu.go. The live
 * menu nests the very same item structs the staff menu uses.
 */
import type { MenuCategory, MenuItem } from '@/features/menu/interfaces'

export type {
  MenuItem as GuestMenuItem,
  MenuModifierGroup as GuestModifierGroup,
} from '@/features/menu/interfaces'

export interface GuestMenuCategory extends MenuCategory {
  items: MenuItem[]
}

/** GET /public/venues/:slug/menu */
export interface GuestMenu {
  venue_id: string
  venue_name: string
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
  call_id: string
  /** False when no waiter was on shift to receive the alert. */
  waiter_notified: boolean
  message: string
}
