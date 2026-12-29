import type { Station } from '@/features/stations/interfaces'
import { fold } from '@/lib/menu-tags'
import type { MenuItem } from '../interfaces'

const DRINKS =
  /\b(drinks?|beverages?|boissons?|beers?|bieres?|ciders?|wines?|vins?|cocktails?|mocktails?|spirits?|liquors?|liqueurs?|whisk(e)?ys?|gins?|rums?|vodkas?|champagnes?|sodas?|juices?|jus|smoothies?|coffees?|cafes?|teas?|infusions?|water|shots?|bar)\b/
const NOT_DRINKS = /\b(snacks?|food|bites?|plates?|cakes?)\b/

/**
 * The station a new dish most likely belongs to, or undefined when it is not
 * obvious: the one its category already uses, the only station there is, or the
 * venue's single kitchen or bar judged by the category's name.
 */
export function suggestStation(
  category: { id: string; name: string } | undefined,
  items: MenuItem[],
  stations: Station[],
): string | undefined {
  const active = stations.filter((s) => s.active)
  if (active.length === 1) return active[0].id
  if (!category) return undefined

  const siblings = items.filter((i) => i.category_id === category.id && i.station_id)
  const used = new Set(siblings.map((i) => i.station_id))
  if (used.size > 1) return undefined
  const [only] = used
  if (only && active.some((s) => s.id === only)) return only

  const name = fold(category.name)
  const kind = DRINKS.test(name) && !NOT_DRINKS.test(name) ? 'bar' : 'kitchen'
  const matching = active.filter((s) => s.kind === kind)
  return matching.length === 1 ? matching[0].id : undefined
}
