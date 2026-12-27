import type { ColumnDef } from '@tanstack/react-table'
import {
  ChefHat,
  CircleCheck,
  CircleSlash,
  type LucideIcon,
  MoreHorizontal,
  Pencil,
  Trash2,
  Utensils,
  Wine,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Station, StationKind } from '../interfaces'

const KIND_META: Record<StationKind, { label: string; icon: LucideIcon }> = {
  kitchen: { label: 'Kitchen', icon: ChefHat },
  bar: { label: 'Bar', icon: Wine },
  other: { label: 'Other', icon: MoreHorizontal },
}

interface StationColumnsArgs {
  itemCount: (stationId: string) => number
  canManage: boolean
  onEdit: (station: Station) => void
  onDelete: (station: Station) => void
}

/** TanStack column defs for the stations DataTable. */
export function stationColumns({
  itemCount,
  canManage,
  onEdit,
  onDelete,
}: StationColumnsArgs): ColumnDef<Station>[] {
  const cols: ColumnDef<Station>[] = [
    {
      accessorKey: 'name',
      header: 'Station',
      cell: ({ row }) => {
        const meta = KIND_META[row.original.kind] ?? KIND_META.other
        const Icon = meta.icon
        return (
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon className="h-4 w-4" />
            </span>
            <span className="font-medium">{row.original.name}</span>
          </div>
        )
      },
    },
    {
      accessorKey: 'kind',
      header: 'Kind',
      cell: ({ row }) => {
        const meta = KIND_META[row.original.kind] ?? KIND_META.other
        const Icon = meta.icon
        return (
          <Badge variant="outline" className="gap-1 font-normal">
            <Icon className="h-3 w-3" /> {meta.label}
          </Badge>
        )
      },
    },
    {
      id: 'items',
      header: 'Menu items',
      cell: ({ row }) => (
        <span className="inline-flex items-center gap-1 tabular-nums text-muted-foreground">
          <Utensils className="h-3.5 w-3.5" />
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
            <CircleSlash className="h-3 w-3" /> Inactive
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
