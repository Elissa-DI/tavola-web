/**
 * Dietary tags and allergens are free text typed by the venue ("Gluten-free",
 * "gluten_free", "Nuts"). These helpers fold spelling variants together and
 * give the well-known ones an icon and a tidy label.
 */
import {
  BadgeCheck,
  Bean,
  BeanOff,
  CandyOff,
  CircleAlert,
  Egg,
  EggOff,
  Fish,
  Flame,
  Leaf,
  type LucideIcon,
  Milk,
  MilkOff,
  Nut,
  NutOff,
  Shell,
  Sprout,
  Vegan,
  Wheat,
  WheatOff,
  Wine,
  WineOff,
} from 'lucide-react'

/** Anything carrying the venue's free-text tags: a guest or a staff menu item. */
interface Tagged {
  dietary_tags?: string[] | null
  allergens?: string[] | null
}

export interface MenuTag {
  key: string
  label: string
  icon: LucideIcon
}

const DIETS: Record<string, { label: string; icon: LucideIcon }> = {
  vegan: { label: 'Vegan', icon: Vegan },
  'plant based': { label: 'Plant-based', icon: Sprout },
  vegetarian: { label: 'Vegetarian', icon: Leaf },
  pescatarian: { label: 'Pescatarian', icon: Fish },
  'gluten free': { label: 'Gluten-free', icon: WheatOff },
  'dairy free': { label: 'Dairy-free', icon: MilkOff },
  'lactose free': { label: 'Lactose-free', icon: MilkOff },
  'nut free': { label: 'Nut-free', icon: NutOff },
  'egg free': { label: 'Egg-free', icon: EggOff },
  'soy free': { label: 'Soy-free', icon: BeanOff },
  'sugar free': { label: 'Sugar-free', icon: CandyOff },
  'alcohol free': { label: 'Alcohol-free', icon: WineOff },
  organic: { label: 'Organic', icon: Sprout },
  spicy: { label: 'Spicy', icon: Flame },
}

const ALLERGEN_ICONS: Record<string, LucideIcon> = {
  nut: Nut,
  'tree nut': Nut,
  peanut: Nut,
  dairy: Milk,
  milk: Milk,
  lactose: Milk,
  gluten: Wheat,
  wheat: Wheat,
  egg: Egg,
  fish: Fish,
  shellfish: Shell,
  crustacean: Shell,
  mollusc: Shell,
  mollusk: Shell,
  soy: Bean,
  soya: Bean,
  alcohol: Wine,
  sulphite: Wine,
  sulfite: Wine,
}

/** Lower-case and strip accents, so "crème brûlée" is found by "creme brulee". */
export const fold = (text: string): string =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

const normalize = (raw: string): string => fold(raw).replace(/[_\-\s]+/g, ' ').trim()

const sentenceCase = (raw: string): string => {
  const text = raw.replace(/[_\s]+/g, ' ').trim()
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function dietTag(raw: string): MenuTag {
  const key = normalize(raw)
  return { key, ...(DIETS[key] ?? { label: sentenceCase(raw), icon: BadgeCheck }) }
}

/** Allergen keys drop a plural "s", so "Egg" and "eggs" are one allergen. */
export function allergenTag(raw: string): MenuTag {
  const key = normalize(raw).replace(/s$/, '')
  return { key, label: sentenceCase(raw), icon: ALLERGEN_ICONS[key] ?? CircleAlert }
}

/** Names venues use interchangeably for one source of trouble. */
const ALLERGEN_FAMILIES = [
  ['dairy', 'milk', 'lactose'],
  ['gluten', 'wheat'],
  ['shellfish', 'crustacean', 'mollusc', 'mollusk'],
  ['sulphite', 'sulfite'],
]

/**
 * Whether two allergen keys may mean the same thing. Loose on purpose: "nuts"
 * covers "tree nuts" and "peanuts" in both directions, and "milk" covers
 * "dairy". Hiding one dish too many is the safe error.
 */
export function allergensOverlap(a: string, b: string): boolean {
  if (a.includes(b) || b.includes(a)) return true
  return ALLERGEN_FAMILIES.some(
    (family) =>
      family.some((name) => a.includes(name)) && family.some((name) => b.includes(name)),
  )
}

function unique(tags: MenuTag[]): MenuTag[] {
  return [...new Map(tags.filter((t) => t.key).map((t) => [t.key, t])).values()]
}

export const dietsOf = (item: Tagged): MenuTag[] =>
  unique((item.dietary_tags ?? []).map(dietTag))

export const allergensOf = (item: Tagged): MenuTag[] =>
  unique((item.allergens ?? []).map(allergenTag))

/** The distinct tags across a menu, most common first. */
export function collectTags(items: Tagged[], read: (item: Tagged) => MenuTag[]): MenuTag[] {
  const found = new Map<string, { tag: MenuTag; count: number }>()
  for (const tag of items.flatMap(read)) {
    const entry = found.get(tag.key)
    if (entry) entry.count += 1
    else found.set(tag.key, { tag, count: 1 })
  }
  return [...found.values()]
    .sort((a, b) => b.count - a.count || a.tag.label.localeCompare(b.tag.label))
    .map((entry) => entry.tag)
}
