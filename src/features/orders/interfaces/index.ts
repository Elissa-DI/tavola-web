/**
 * Orders engine DTOs — mirrored field-for-field (snake_case) from the Go
 * backend (internal/domain/order.go). Money is integer minor units
 * (`*_cents`); times are UTC ISO strings.
 */

import type { InvoiceStatus } from '@/features/invoices/interfaces'
import type { Station } from '@/features/stations/interfaces'

/** `remote` orders are no longer taken here; old ones are still shown. */
export type OrderType = 'dine_in' | 'takeaway' | 'remote'

export type OrderStatus =
  | 'open'
  | 'in_progress'
  | 'ready'
  | 'served'
  | 'completed'
  | 'cancelled'

export type TicketStatus =
  | 'queued'
  | 'preparing'
  | 'ready'
  | 'served'
  | 'cancelled'

export type ServeTiming = 'immediate' | 'with_order'

export type OrderSource = 'staff' | 'guest'

export type WaiterCallStatus = 'pending' | 'acknowledged' | 'resolved'

export interface OrderItemModifier {
  modifier_id: string
  name: string
  price_cents: number
}

export interface OrderItem {
  id: string
  order_id: string
  ticket_id?: string | null
  venue_id: string
  menu_item_id?: string | null
  variant_id?: string | null
  station_id?: string | null
  name: string
  variant_name?: string
  unit_price_cents: number
  quantity: number
  line_total_cents: number
  notes?: string
  modifiers?: OrderItemModifier[]
  created_at: string
}

export interface Ticket {
  id: string
  venue_id: string
  order_id: string
  station_id?: string | null
  status: TicketStatus
  serve_timing: ServeTiming
  assigned_waiter_id?: string | null
  assigned_at?: string | null
  /** Closed by the system because nobody tapped "served". */
  auto_served: boolean
  est_prep_minutes: number
  queued_at: string
  preparing_at?: string | null
  ready_at?: string | null
  served_at?: string | null
  cancelled_at?: string | null
  /** Joined on every read, so no page needs the stations or users lists. */
  station_name?: string
  station_kind?: 'kitchen' | 'bar' | 'other'
  assigned_waiter_name?: string
  order_type: OrderType
  order_source: OrderSource
  order_notes?: string
  guest_name?: string
  table_label?: string
  placed_at: string
  created_by?: string | null
  created_by_name?: string
  items?: OrderItem[]
  created_at: string
  updated_at: string
}

export interface Order {
  id: string
  venue_id: string
  table_id?: string | null
  type: OrderType
  status: OrderStatus
  guest_name?: string
  guest_phone?: string
  notes?: string
  subtotal_cents: number
  currency: string
  created_by?: string | null
  eta_at?: string | null
  placed_at: string
  ready_at?: string | null
  served_at?: string | null
  completed_at?: string | null
  cancelled_at?: string | null
  cancel_reason?: string
  source: OrderSource
  drinks_timing: ServeTiming
  /** Has to be paid before the stations get it. */
  pay_first: boolean
  /** When a pay-first order went to the stations. */
  released_at?: string | null
  /** The order's invoice in short, once there is one. */
  bill?: { id: string; number: string; status: InvoiceStatus } | null
  table_label?: string
  created_by_name?: string
  /** Only on list reads. */
  station_names?: string[]
  items?: OrderItem[]
  tickets?: Ticket[]
  created_at: string
  updated_at: string
}

export interface WaiterCall {
  id: string
  venue_id: string
  table_id?: string | null
  table_label: string
  waiter_id?: string | null
  waiter_name?: string
  note?: string
  status: WaiterCallStatus
  created_at: string
  acknowledged_at?: string | null
  resolved_at?: string | null
}

/** Query filter for GET /orders. */
export interface OrderFilter {
  status?: OrderStatus
  type?: OrderType
}

/** One requested line in POST /orders (mirrors orderLineRequest). */
export interface CreateOrderLine {
  menu_item_id: string
  variant_id?: string
  quantity: number
  notes?: string
  modifier_ids?: string[]
}

/** Request body for POST /orders (mirrors createOrderRequest). */
export interface CreateOrderPayload {
  type: OrderType
  table_id?: string
  guest_name?: string
  guest_phone?: string
  notes?: string
  drinks_timing?: ServeTiming
  pay_first?: boolean
  /** Same key on a retry returns the first order instead of a second one. */
  client_key?: string
  lines: CreateOrderLine[]
}

/** GET /me/board: the live tickets of the stations I work at. */
export interface Board {
  stations: Station[]
  tickets: Ticket[]
  /** True for managers, who see every station. */
  all: boolean
}
