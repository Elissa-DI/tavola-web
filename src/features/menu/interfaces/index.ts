/**
 * Menu DTOs — mirrored field-for-field (snake_case) from the Go backend
 * (internal/domain/menu.go). Money is integer minor units (`*_cents`).
 */

export interface MenuCategory {
  id: string
  venue_id: string
  name: string
  description: string
  sort_order: number
  active: boolean
  created_at: string
  updated_at: string
  deleted_at?: string | null
}

export interface MenuVariant {
  id: string
  item_id: string
  name: string
  price_cents: number
  sort_order: number
}

export interface MenuModifier {
  id: string
  group_id: string
  name: string
  price_cents: number
  sort_order: number
}

export interface MenuModifierGroup {
  id: string
  item_id: string
  name: string
  min_select: number
  max_select: number
  required: boolean
  sort_order: number
  modifiers?: MenuModifier[]
}

export interface MenuItem {
  id: string
  venue_id: string
  category_id: string
  station_id?: string | null
  /** Set when the dish has a station; readable without stations.view. */
  station_name?: string
  name: string
  description: string
  price_cents: number
  currency: string
  available: boolean
  dietary_tags: string[]
  allergens: string[]
  image_url: string
  prep_minutes: number
  sort_order: number
  variants?: MenuVariant[]
  modifier_groups?: MenuModifierGroup[]
  created_at: string
  updated_at: string
  deleted_at?: string | null
}

/** Request body for POST/PUT /menu/categories. */
export interface CategoryPayload {
  name: string
  description: string
  sort_order: number
  active: boolean
}

/** Request body for POST/PUT /menu/items. */
export interface ItemPayload {
  category_id: string
  station_id?: string
  name: string
  description: string
  price_cents: number
  currency: string
  available: boolean
  dietary_tags: string[]
  allergens: string[]
  image_url?: string
  prep_minutes: number
  sort_order: number
  /** The server replaces both lists, so always send them complete. */
  variants: { name: string; price_cents: number; sort_order: number }[]
  modifier_groups: {
    name: string
    min_select: number
    max_select: number
    required: boolean
    sort_order: number
    modifiers: { name: string; price_cents: number; sort_order: number }[]
  }[]
}
