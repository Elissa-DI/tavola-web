/**
 * Station DTOs — mirrored from internal/domain/station.go. A station is a
 * service point (kitchen/bar) that menu items route to; orders fan out into
 * one ticket per station.
 */

export type StationKind = 'kitchen' | 'bar' | 'other'

export const STATION_KINDS: StationKind[] = ['kitchen', 'bar', 'other']

export interface StationStaff {
  id: string
  name: string
  roles: string[]
}

export interface Station {
  id: string
  venue_id: string
  name: string
  kind: StationKind
  sort_order: number
  active: boolean
  /** People assigned here. Empty: everyone with the matching role works it. */
  staff?: StationStaff[] | null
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
