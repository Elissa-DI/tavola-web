/**
 * Orders engine DTOs — mirrored field-for-field (snake_case) from the Go
 * backend (internal/domain/order.go). Money is integer minor units
 * (`*_cents`); times are UTC ISO strings.
 */

export type OrderType = 'dine_in' | 'takeaway' | 'remote'

export const ORDER_TYPES: OrderType[] = ['dine_in', 'takeaway', 'remote']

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
  est_prep_minutes: number
  queued_at: string
  preparing_at?: string | null
  ready_at?: string | null
  served_at?: string | null
  cancelled_at?: string | null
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
  lines: CreateOrderLine[]
}
