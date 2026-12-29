import { Link } from '@tanstack/react-router'
import type { ColumnDef } from '@tanstack/react-table'
import { CircleCheck, CircleSlash, Pencil, Trash2 } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { allergensOf, dietsOf } from '@/lib/menu-tags'
import {
  AllergenBadges,
  AvailabilityBadge,
  DietBadges,
  NoStationBadge,
} from '../components/dish-badges'
import { DishPhoto } from '../components/dish-photo'
import type { MenuCategory, MenuItem } from '../interfaces'
import { formatCents } from '../lib/money'

const none = <span className="text-muted-foreground">None</span>

/** Search covers what the row says, not just the name. */
const searchText = (i: MenuItem) =>
  [i.name, i.description, ...dietsOf(i).map((t) => t.label), ...allergensOf(i).map((t) => t.label)].join(
    ' ',
  )

/** Columns every role sees. The id `name` is what the search box is wired to. */
function dishColumns(categoryName: (id: string) => string): Record<
  'name' | 'category' | 'dietary' | 'allergens' | 'prep' | 'price',
  ColumnDef<MenuItem>
> {
  return {
    name: {
      id: 'name',
      accessorFn: searchText,
      header: 'Dish',
      cell: ({ row }) => {
        const i = row.original
        return (
          <div className="flex items-center gap-3">
            <DishPhoto
              src={i.image_url}
              className="h-11 w-11 shrink-0 rounded-lg"
              iconClassName="h-4 w-4"
            />
            <div className="min-w-0 max-w-64 space-y-0.5">
              <div className="truncate font-medium">{i.name}</div>
              {i.description && (
                <div className="line-clamp-1 text-xs text-muted-foreground">{i.description}</div>
              )}
            </div>
          </div>
        )
      },
    },
    category: {
      id: 'category',
      header: 'Category',
      cell: ({ row }) => (
        <Badge variant="outline" className="font-normal">
          {categoryName(row.original.category_id)}
        </Badge>
      ),
    },
    dietary: {
      id: 'dietary',
      header: 'Dietary',
      cell: ({ row }) =>
        dietsOf(row.original).length === 0 ? (
          none
        ) : (
          <div className="flex flex-wrap gap-1">
            <DietBadges item={row.original} />
          </div>
        ),
    },
    allergens: {
      id: 'allergens',
      header: 'Allergens',
      cell: ({ row }) =>
        allergensOf(row.original).length === 0 ? (
          <span className="text-muted-foreground">None listed</span>
        ) : (
          <div className="flex flex-wrap gap-1">
            <AllergenBadges item={row.original} />
          </div>
        ),
    },
    prep: {
      id: 'prep',
      header: 'Prep time',
      cell: ({ row }) =>
        row.original.prep_minutes > 0 ? (
          <span className="whitespace-nowrap tabular-nums">{row.original.prep_minutes} min</span>
        ) : (
          <span className="text-muted-foreground">Not set</span>
        ),
    },
    price: {
      id: 'price',
      header: () => <div className="text-right">Price</div>,
      cell: ({ row }) => (
        <div className="text-right font-medium tabular-nums">
          {formatCents(row.original.price_cents, row.original.currency)}
        </div>
      ),
    },
  }
}

export function waiterColumns(categoryName: (id: string) => string): ColumnDef<MenuItem>[] {
  const c = dishColumns(categoryName)
  return [
    c.name,
    {
      id: 'available',
      header: 'Status',
      cell: ({ row }) => <AvailabilityBadge available={row.original.available} />,
    },
    c.allergens,
    c.dietary,
    c.prep,
    c.category,
    c.price,
  ]
}

interface ManagerColumnsArgs {
  categoryName: (id: string) => string
  busyId?: string
  onToggle: (item: MenuItem, available: boolean) => void
  onDelete: (item: MenuItem) => void
}

export function managerColumns({
  categoryName,
  busyId,
  onToggle,
  onDelete,
}: ManagerColumnsArgs): ColumnDef<MenuItem>[] {
  const c = dishColumns(categoryName)
  return [
    c.name,
    c.category,
    {
      id: 'station',
      header: 'Station',
      cell: ({ row }) =>
        row.original.station_name ? (
          <span className="text-sm">{row.original.station_name}</span>
        ) : (
          <NoStationBadge />
        ),
    },
    c.dietary,
    c.allergens,
    c.prep,
    c.price,
    {
      id: 'available',
      header: 'Available',
      cell: ({ row }) => (
        <Switch
          checked={row.original.available}
          disabled={busyId === row.original.id}
          onCheckedChange={(on) => onToggle(row.original, on)}
          aria-label={`${row.original.name} available`}
        />
      ),
    },
    {
      id: 'actions',
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => (
        <div className="flex justify-end gap-1">
          <Button asChild size="icon" variant="ghost">
            <Link
              to="/menu/$itemId/edit"
              params={{ itemId: row.original.id }}
              aria-label={`Edit ${row.original.name}`}
            >
              <Pencil />
            </Link>
          </Button>
          <Button
            size="icon"
            variant="ghost"
            aria-label={`Delete ${row.original.name}`}
            onClick={() => onDelete(row.original)}
          >
            <Trash2 className="text-destructive" />
          </Button>
        </div>
      ),
    },
  ]
}

interface CategoryColumnsArgs {
  itemCount: (categoryId: string) => number
  canManage: boolean
  onEdit: (category: MenuCategory) => void
  onDelete: (category: MenuCategory) => void
}

/** TanStack column defs for the menu categories DataTable. */
export function categoryColumns({
  itemCount,
  canManage,
  onEdit,
  onDelete,
}: CategoryColumnsArgs): ColumnDef<MenuCategory>[] {
  const cols: ColumnDef<MenuCategory>[] = [
    {
      accessorKey: 'name',
      header: 'Category',
      cell: ({ row }) => {
        const c = row.original
        return (
          <div className="space-y-0.5">
            <div className="font-medium">{c.name}</div>
            {c.description && (
              <div className="line-clamp-1 text-xs text-muted-foreground">
                {c.description}
              </div>
            )}
          </div>
        )
      },
    },
    {
      id: 'items',
      header: 'Dishes',
      cell: ({ row }) => (
        <span className="tabular-nums text-muted-foreground">
          {itemCount(row.original.id)}
        </span>
      ),
    },
    {
      accessorKey: 'sort_order',
      header: 'Menu order',
      cell: ({ row }) => (
        <span className="tabular-nums">{row.original.sort_order}</span>
      ),
    },
    {
      accessorKey: 'active',
      header: 'Status',
      cell: ({ row }) =>
        row.original.active ? (
          <Badge className="gap-1 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-400">
            <CircleCheck className="h-3 w-3" /> Active
          </Badge>
        ) : (
          <Badge variant="secondary" className="gap-1">
            <CircleSlash className="h-3 w-3" /> Hidden
          </Badge>
        ),
    },
  ]

  if (canManage) {
    cols.push({
      id: 'actions',
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => (
        <div className="flex justify-end gap-1">
          <Button
            size="icon"
            variant="ghost"
            aria-label={`Edit ${row.original.name}`}
            onClick={() => onEdit(row.original)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            aria-label={`Delete ${row.original.name}`}
            onClick={() => onDelete(row.original)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    })
  }

  return cols
}
