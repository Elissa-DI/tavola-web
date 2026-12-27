import type { ColumnDef } from '@tanstack/react-table'
import { BellRing, Check, Clock, HandPlatter, MapPin } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { WaiterCall, WaiterCallStatus } from '../interfaces'
import { formatTime } from '../lib/format'

const CALL_BADGE: Record<WaiterCallStatus, { label: string; className: string }> = {
  pending: {
    label: 'Pending',
    className: 'bg-rose-500/15 text-rose-700 dark:text-rose-400',
  },
  acknowledged: {
    label: 'Acknowledged',
    className: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
  },
  resolved: { label: 'Resolved', className: 'bg-muted text-muted-foreground' },
}

interface CallColumnsArgs {
  canManage: boolean
  acknowledging: boolean
  resolving: boolean
  onAcknowledge: (call: WaiterCall) => void
  onResolve: (call: WaiterCall) => void
}

/** TanStack column defs for the waiter-calls DataTable. */
export function callColumns({
  canManage,
  acknowledging,
  resolving,
  onAcknowledge,
  onResolve,
}: CallColumnsArgs): ColumnDef<WaiterCall>[] {
  const cols: ColumnDef<WaiterCall>[] = [
    {
      accessorKey: 'table_label',
      header: 'Table',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400">
            <BellRing className="h-4 w-4" />
          </span>
          <span className="inline-flex items-center gap-1 font-medium">
            <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
            {row.original.table_label || 'Unknown table'}
          </span>
        </div>
      ),
    },
    {
      id: 'note',
      header: 'Note',
      cell: ({ row }) =>
        row.original.note ? (
          <span className="text-sm text-muted-foreground">{row.original.note}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const meta = CALL_BADGE[row.original.status]
        return <Badge className={cn('hover:opacity-90', meta.className)}>{meta.label}</Badge>
      },
    },
    {
      id: 'created_at',
      header: 'Raised',
      cell: ({ row }) => (
        <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
          <Clock className="h-3.5 w-3.5" />
          {formatTime(row.original.created_at)}
        </span>
      ),
    },
  ]

  if (canManage) {
    cols.push({
      id: 'actions',
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => {
        const call = row.original
        if (call.status === 'resolved') {
          return <div className="text-right text-xs text-muted-foreground">Closed</div>
        }
        return (
          <div className="flex justify-end gap-1">
            {call.status === 'pending' && (
              <Button
                size="icon"
                variant="ghost"
                aria-label="Acknowledge call"
                title="Acknowledge"
                disabled={acknowledging}
                onClick={() => onAcknowledge(call)}
              >
                <Check className="h-4 w-4" />
              </Button>
            )}
            <Button
              size="icon"
              variant="ghost"
              aria-label="Resolve call"
              title="Resolve"
              disabled={resolving}
              onClick={() => onResolve(call)}
            >
              <HandPlatter className="h-4 w-4 text-primary" />
            </Button>
          </div>
        )
      },
    })
  }

  return cols
}
