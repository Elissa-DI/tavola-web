import type { ColumnDef } from '@tanstack/react-table'
import { BellRing, CircleCheck, Clock, Footprints } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { WaiterCall } from '../interfaces'
import { formatTime, tableTitle } from '../lib/format'
import { CALL_STATUS_META } from '../lib/status'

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
      id: 'table',
      header: 'Table',
      accessorFn: (c) => `${tableTitle(c.table_label)} ${c.note ?? ''} ${c.waiter_name ?? ''}`,
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400">
            <BellRing className="h-4 w-4" />
          </span>
          <span className="font-medium">{tableTitle(row.original.table_label)}</span>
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
          <span className="text-sm text-muted-foreground">No note</span>
        ),
    },
    {
      id: 'waiter',
      header: 'Waiter',
      cell: ({ row }) => (
        <span className="text-sm">{row.original.waiter_name || 'Nobody yet'}</span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const meta = CALL_STATUS_META[row.original.status]
        return (
          <Badge className={cn('gap-1 whitespace-nowrap hover:opacity-90', meta.badge)}>
            <meta.icon className="h-3 w-3" /> {meta.label}
          </Badge>
        )
      },
    },
    {
      accessorKey: 'created_at',
      header: 'Called',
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
          return null
        }
        return (
          <div className="flex justify-end gap-1">
            {call.status === 'pending' && (
              <Button
                size="sm"
                variant="ghost"
                disabled={acknowledging}
                onClick={() => onAcknowledge(call)}
              >
                <Footprints /> On the way
              </Button>
            )}
            <Button size="sm" variant="outline" disabled={resolving} onClick={() => onResolve(call)}>
              <CircleCheck /> Done
            </Button>
          </div>
        )
      },
    })
  }

  return cols
}
