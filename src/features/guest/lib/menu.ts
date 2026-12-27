import { formatCents } from '@/features/menu/lib/money'
import type {
  GuestMenuCategory,
  GuestMenuItem,
  GuestModifierGroup,
  GuestTable,
} from '../interfaces'
import { allergensOf, allergensOverlap, dietsOf, fold } from '@/lib/menu-tags'

export interface MenuFilters {
  query: string
  /** Dietary tag keys a dish must carry (all of them). */
  diets: string[]
  /** Allergen keys a dish must not list. */
  avoid: string[]
}

export const NO_FILTERS: MenuFilters = { query: '', diets: [], avoid: [] }

function matchesQuery(item: GuestMenuItem, category: GuestMenuCategory, words: string[]) {
  if (words.length === 0) return true
  const text = fold(
    [
      item.name,
      item.description,
      category.name,
      ...dietsOf(item).map((t) => t.label),
      ...(item.variants ?? []).map((v) => v.name),
    ].join(' '),
  )
  return words.every((word) => text.includes(word))
}

function suitsDiets(item: GuestMenuItem, wanted: string[]) {
  if (wanted.length === 0) return true
  const has = new Set(dietsOf(item).map((t) => t.key))
  // A dish tagged only "vegan" is vegetarian too.
  return wanted.every((key) => has.has(key) || (key === 'vegetarian' && has.has('vegan')))
}

function listsAllergen(item: GuestMenuItem, avoid: string[]) {
  if (avoid.length === 0) return false
  const listed = allergensOf(item)
  return avoid.some((key) => listed.some((tag) => allergensOverlap(tag.key, key)))
}

/** Categories with their matching dishes; empty categories are dropped. */
export function filterMenu(
  categories: GuestMenuCategory[],
  { query, diets, avoid }: MenuFilters,
): GuestMenuCategory[] {
  const words = fold(query).split(/\s+/).filter(Boolean)
  return categories
    .map((category) => ({
      ...category,
      items: (category.items ?? []).filter(
        (item) =>
          matchesQuery(item, category, words) &&
          suitsDiets(item, diets) &&
          !listsAllergen(item, avoid),
      ),
    }))
    .filter((category) => category.items.length > 0)
}

/** A variant's price replaces the item's, so dishes with variants show a range start. */
export function priceOf(item: GuestMenuItem): { from: boolean; text: string } {
  const prices = (item.variants ?? []).map((v) => v.price_cents)
  if (prices.length === 0) {
    return { from: false, text: formatCents(item.price_cents, item.currency) }
  }
  const lowest = Math.min(...prices)
  return {
    from: Math.max(...prices) > lowest,
    text: formatCents(lowest, item.currency),
  }
}

/** Selection bounds in words. A max of 0 means "no limit" on the backend. */
export function modifierRule(group: GuestModifierGroup): string {
  const min = Math.max(group.min_select, group.required ? 1 : 0)
  const max = group.max_select
  if (min === 0) {
    if (max <= 0) return 'Optional, as many as you like'
    return max === 1 ? 'Optional, pick one' : `Optional, up to ${max}`
  }
  if (max <= 0) return `At least ${min}`
  return max > min ? `Pick ${min} to ${max}` : `Pick ${min}`
}

/** "4" or "T4" reads as "Table 4"; a named space ("Patio 3") stands alone. */
export function tableName(table: GuestTable): string {
  const label = table.label.trim()
  if (/\p{L}{3,}/u.test(label)) return label
  return `${table.kind === 'room' ? 'Room' : 'Table'} ${label}`.trim()
}
