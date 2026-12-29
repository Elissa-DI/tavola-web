import {
  CircleCheck,
  CircleSlash,
  Eye,
  EyeOff,
  Image,
  ImageOff,
  type LucideIcon,
  TriangleAlert,
} from 'lucide-react'

import type { SortOption, TableFilter } from '@/components/data-table'
import { allergensOf, collectTags, dietsOf } from '@/lib/menu-tags'
import type { MenuCategory, MenuItem } from '../interfaces'

const NO_STATION = 'none'

interface ItemFilterArgs {
  items: MenuItem[]
  categories: MenuCategory[]
  /** Adds station, image and date filters, which only managers need. */
  manager: boolean
}

export function itemFilters({ items, categories, manager }: ItemFilterArgs): TableFilter<MenuItem>[] {
  const tagOptions = (read: typeof dietsOf) =>
    collectTags(items, read).map((t) => ({ value: t.key, label: t.label, icon: t.icon }))
  const stations = new Map(
    items.flatMap((i) => (i.station_id && i.station_name ? [[i.station_id, i.station_name]] : [])),
  )
  const noStation: { value: string; label: string; icon?: LucideIcon } = {
    value: NO_STATION,
    label: 'No station',
    icon: TriangleAlert,
  }

  return [
    ...(manager
      ? ([
          {
            id: 'category',
            label: 'Category',
            type: 'select',
            options: categories.map((c) => ({ value: c.id, label: c.name })),
            value: (i) => i.category_id,
          },
          {
            id: 'station',
            label: 'Station',
            type: 'select',
            options: [...[...stations].map(([value, label]) => ({ value, label })), noStation],
            value: (i) => i.station_id ?? NO_STATION,
          },
        ] satisfies TableFilter<MenuItem>[])
      : []),
    {
      id: 'available',
      label: 'Availability',
      type: 'select',
      options: [
        { value: 'yes', label: 'Available', icon: CircleCheck },
        { value: 'no', label: 'Unavailable', icon: CircleSlash },
      ],
      value: (i) => (i.available ? 'yes' : 'no'),
    },
    { id: 'price', label: 'Price', type: 'money', value: (i) => i.price_cents },
    {
      id: 'diet',
      label: 'Dietary',
      type: 'select',
      options: tagOptions(dietsOf),
      value: (i) => dietsOf(i).map((t) => t.key),
    },
    {
      id: 'allergen',
      label: 'Contains allergen',
      type: 'select',
      options: tagOptions(allergensOf),
      value: (i) => allergensOf(i).map((t) => t.key),
    },
    { id: 'prep', label: 'Prep time (minutes)', type: 'number', value: (i) => i.prep_minutes },
    ...(manager
      ? ([
          {
            id: 'image',
            label: 'Photo',
            type: 'select',
            options: [
              { value: 'yes', label: 'Has a photo', icon: Image },
              { value: 'no', label: 'No photo', icon: ImageOff },
            ],
            value: (i) => (i.image_url ? 'yes' : 'no'),
          },
          { id: 'created', label: 'Date added', type: 'date', value: (i) => i.created_at },
        ] satisfies TableFilter<MenuItem>[])
      : []),
  ]
}

const COMMON_SORTS: SortOption<MenuItem>[] = [
  { id: 'name', label: 'Name', value: (i) => i.name },
  { id: 'price', label: 'Price', value: (i) => i.price_cents },
  { id: 'prep', label: 'Prep time', value: (i) => i.prep_minutes },
]

export const WAITER_SORTS = COMMON_SORTS

export const MANAGER_SORTS: SortOption<MenuItem>[] = [
  ...COMMON_SORTS,
  { id: 'order', label: 'Menu order', value: (i) => i.sort_order },
  { id: 'created', label: 'Date added', value: (i) => i.created_at },
  { id: 'updated', label: 'Last changed', value: (i) => i.updated_at },
]

export function categoryFilters(
  itemCount: (categoryId: string) => number,
): TableFilter<MenuCategory>[] {
  return [
    {
      id: 'status',
      label: 'Status',
      type: 'select',
      options: [
        { value: 'active', label: 'Active', icon: Eye },
        { value: 'hidden', label: 'Hidden', icon: EyeOff },
      ],
      value: (c) => (c.active ? 'active' : 'hidden'),
    },
    { id: 'dishes', label: 'Number of dishes', type: 'number', value: (c) => itemCount(c.id) },
    { id: 'created', label: 'Date added', type: 'date', value: (c) => c.created_at },
  ]
}

export function categorySorts(
  itemCount: (categoryId: string) => number,
): SortOption<MenuCategory>[] {
  return [
    { id: 'order', label: 'Menu order', value: (c) => c.sort_order },
    { id: 'name', label: 'Name', value: (c) => c.name },
    { id: 'dishes', label: 'Number of dishes', value: (c) => itemCount(c.id) },
    { id: 'created', label: 'Date added', value: (c) => c.created_at },
  ]
}
