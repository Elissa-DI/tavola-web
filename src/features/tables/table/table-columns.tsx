import type { ColumnDef } from '@tanstack/react-table'
import {
  CircleSlash,
  DoorOpen,
  MapPin,
  Pencil,
  QrCode,
  RotateCcw,
  SlidersHorizontal,
  Square,
  Trash2,
  Users,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Table } from '../interfaces'
import { STATE_META } from '../lib/table-state'

interface TableColumnsArgs {
  canManage: boolean
  onShowQr: (table: Table) => void
  onEdit: (table: Table) => void
  onSetState: (table: Table) => void
  onRelease: (table: Table) => void
  onDelete: (table: Table) => void
}

/** TanStack column defs for the tables/rooms DataTable. */
export function tableColumns({
  canManage,
  onShowQr,
  onEdit,
  onSetState,
  onRelease,
  onDelete,
}: TableColumnsArgs): ColumnDef<Table>[] {
  const cols: ColumnDef<Table>[] = [
    {
      accessorKey: 'label',
      header: 'Space',
      cell: ({ row }) => {
        const t = row.original
        const Icon = t.kind === 'room' ? DoorOpen : Square
        return (
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0 space-y-0.5">
              <div className="truncate font-medium">{t.label}</div>
              <div className="font-mono text-xs text-muted-foreground">
                {t.public_code}
              </div>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: 'kind',
      header: 'Kind',
      cell: ({ row }) => (
        <Badge variant="outline" className="font-normal capitalize">
          {row.original.kind}
        </Badge>
      ),
    },
    {
      id: 'zone',
      header: 'Zone',
      cell: ({ row }) =>
        row.original.zone ? (
          <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            {row.original.zone}
          </span>
        ) : (
          <span className="text-muted-foreground">None</span>
        ),
    },
    {
      accessorKey: 'seats',
      header: 'Seats',
      cell: ({ row }) => (
        <span className="inline-flex items-center gap-1 tabular-nums">
          <Users className="h-3.5 w-3.5 text-muted-foreground" />
          {row.original.seats}
        </span>
      ),
    },
    {
      accessorKey: 'state',
      header: 'State',
      cell: ({ row }) => {
        const meta = STATE_META[row.original.state] ?? STATE_META.available
        const Icon = meta.icon
        return (
          <div className="flex flex-wrap gap-1">
            <Badge className={cn('gap-1 hover:opacity-90', meta.badge)}>
              <Icon className="h-3 w-3" /> {meta.label}
            </Badge>
            {!row.original.active && (
              <Badge variant="secondary" className="gap-1">
                <CircleSlash className="h-3 w-3" /> Inactive
              </Badge>
            )}
          </div>
        )
      },
    },
  ]

  cols.push({
    id: 'actions',
    header: () => <div className="text-right">Actions</div>,
    cell: ({ row }) => {
      const t = row.original
      return (
        <div className="flex justify-end gap-1">
          <Button
            size="icon"
            variant="ghost"
            aria-label={`Show QR for ${t.label}`}
            title="Guest QR"
            onClick={() => onShowQr(t)}
          >
            <QrCode className="h-4 w-4" />
          </Button>
          {canManage && (
            <>
              <Button
                size="icon"
                variant="ghost"
                aria-label={`Set state for ${t.label}`}
                title="Set state"
                onClick={() => onSetState(t)}
              >
                <SlidersHorizontal className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label={`Release ${t.label}`}
                title="Release to available"
                disabled={t.state === 'available'}
                onClick={() => onRelease(t)}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label={`Edit ${t.label}`}
                onClick={() => onEdit(t)}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label={`Delete ${t.label}`}
                onClick={() => onDelete(t)}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </>
          )}
        </div>
      )
    },
  })

  return cols
}
