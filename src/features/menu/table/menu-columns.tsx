import type { ColumnDef } from '@tanstack/react-table'
import {
  CircleCheck,
  CircleSlash,
  Pencil,
  Trash2,
  Utensils,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { dietsOf } from '@/lib/menu-tags'
import type { MenuCategory, MenuItem } from '../interfaces'
import { formatCents } from '../lib/money'

interface ItemColumnsArgs {
  categoryName: (id: string) => string
  stationName: (id?: string | null) => string
  canManage: boolean
  onEdit: (item: MenuItem) => void
  onDelete: (item: MenuItem) => void
}

/** TanStack column defs for the menu items DataTable. */
export function itemColumns({
  categoryName,
  stationName,
  canManage,
  onEdit,
  onDelete,
}: ItemColumnsArgs): ColumnDef<MenuItem>[] {
  const cols: ColumnDef<MenuItem>[] = [
    {
      accessorKey: 'name',
      header: 'Item',
      cell: ({ row }) => {
        const i = row.original
        return (
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Utensils className="h-4 w-4" />
            </span>
            <div className="min-w-0 space-y-0.5">
              <div className="truncate font-medium">{i.name}</div>
              {i.description && (
                <div className="line-clamp-1 text-xs text-muted-foreground">
                  {i.description}
                </div>
              )}
            </div>
          </div>
        )
      },
    },
    {
      id: 'category',
      header: 'Category',
      cell: ({ row }) => (
        <Badge variant="outline" className="font-normal">
          {categoryName(row.original.category_id)}
        </Badge>
      ),
    },
    {
      id: 'station',
      header: 'Station',
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {stationName(row.original.station_id)}
        </span>
      ),
    },
    {
      id: 'dietary',
      header: 'Dietary',
      cell: ({ row }) => {
        const tags = dietsOf(row.original)
        if (tags.length === 0) return <span className="text-muted-foreground">—</span>
        return (
          <div className="flex flex-wrap gap-1">
            {tags.map(({ key, label, icon: Icon }) => (
              <Badge key={key} variant="secondary" className="gap-1 font-normal">
                <Icon className="h-3 w-3" />
                {label}
              </Badge>
            ))}
          </div>
        )
      },
    },
    {
      accessorKey: 'price_cents',
      header: () => <div className="text-right">Price</div>,
      cell: ({ row }) => (
        <div className="text-right font-medium tabular-nums">
          {formatCents(row.original.price_cents, row.original.currency)}
        </div>
      ),
    },
    {
      accessorKey: 'available',
      header: 'Status',
      cell: ({ row }) =>
        row.original.available ? (
          <Badge className="gap-1 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-400">
            <CircleCheck className="h-3 w-3" /> Available
          </Badge>
        ) : (
          <Badge variant="secondary" className="gap-1">
            <CircleSlash className="h-3 w-3" /> Unavailable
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
      header: 'Items',
      cell: ({ row }) => (
        <span className="tabular-nums text-muted-foreground">
          {itemCount(row.original.id)}
        </span>
      ),
    },
    {
      accessorKey: 'sort_order',
      header: 'Order',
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
