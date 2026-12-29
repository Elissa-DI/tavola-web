/**
 * Table/room DTOs — mirrored field-for-field (snake_case) from the Go backend
 * (internal/domain/table.go). A "table" is a bookable space; high-end venues
 * may sell private rooms instead.
 */

export type TableKind = 'table' | 'room'

export const TABLE_KINDS: TableKind[] = ['table', 'room']

export type TableState =
  | 'available'
  | 'booked'
  | 'seated'
  | 'ordering'
  | 'bill_requested'
  | 'out_of_service'

export const TABLE_STATES: TableState[] = [
  'available',
  'booked',
  'seated',
  'ordering',
  'bill_requested',
  'out_of_service',
]

export interface Table {
  id: string
  venue_id: string
  label: string
  kind: TableKind
  zone: string
  seats: number
  public_code: string
  state: TableState
  held_until?: string | null
  active: boolean
  created_at: string
  updated_at: string
  deleted_at?: string | null
}

/** Request body for POST/PUT /tables. */
export interface TablePayload {
  label: string
  kind: TableKind
  zone: string
  seats: number
  /** False takes the space off the floor: its QR code stops working. */
  active: boolean
}

/** Request body for PUT /tables/:id/state. */
export interface TableStatePayload {
  state: TableState
  held_until?: string | null
}
