/** Mirrors internal/domain/starter.go. */
export type StarterKind = 'menu_categories' | 'stations' | 'tables'

export interface StarterDish {
  key: string
  name: string
  description: string
  price_cents: number
  prep_minutes: number
  dietary_tags: string[]
  allergens: string[]
}

export interface StarterRow {
  key: string
  name: string
  description?: string
  station_kind?: 'kitchen' | 'bar' | 'other'
  table_kind?: 'table' | 'room'
  zone?: string
  seats?: number
  items?: StarterDish[]
}

export interface StarterSuggestions {
  kind: StarterKind
  existing: number
  rows: StarterRow[]
}

/** Request body for POST /starter/:kind. */
export interface StarterPayload {
  rows: {
    key: string
    name: string
    items: { key: string; name: string; price_cents: number }[]
  }[]
}

export interface StarterResult {
  created: number
  dishes: number
}
