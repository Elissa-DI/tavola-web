/**
 * Station DTOs — mirrored from internal/domain/station.go. A station is a
 * service point (kitchen/bar) that menu items route to; orders fan out into
 * one ticket per station.
 */

export type StationKind = 'kitchen' | 'bar' | 'other'

export const STATION_KINDS: StationKind[] = ['kitchen', 'bar', 'other']

export interface Station {
  id: string
  venue_id: string
  name: string
  kind: StationKind
  sort_order: number
  active: boolean
  created_at: string
  updated_at: string
  deleted_at?: string | null
}

/** Request body for POST/PUT /stations. */
export interface StationPayload {
  name: string
  kind: StationKind
  sort_order: number
  active: boolean
}
