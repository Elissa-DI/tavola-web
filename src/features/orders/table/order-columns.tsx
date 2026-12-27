import type { ColumnDef } from '@tanstack/react-table'
import { ChevronRight, Clock, MapPin } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { Order } from '../interfaces'
import { formatCents, formatTime, orderCode } from '../lib/format'
import { ORDER_STATUS_META, ORDER_TYPE_META } from '../lib/status'

interface OrderColumnsArgs {
  tableLabel: (id?: string | null) => string
}

/** TanStack column defs for the orders DataTable. */
export function orderColumns({ tableLabel }: OrderColumnsArgs): ColumnDef<Order>[] {
  return [
    {
      // Searchable blob: code + guest + table label.
      id: 'code',
      header: 'Order',
      accessorFn: (o) =>
        `${orderCode(o.id)} ${o.guest_name ?? ''} ${tableLabel(o.table_id)}`,
      cell: ({ row }) => {
        const o = row.original
        return (
          <div className="space-y-0.5">
            <div className="font-medium tabular-nums">{orderCode(o.id)}</div>
            {o.guest_name && (
              <div className="text-xs text-muted-foreground">{o.guest_name}</div>
            )}
          </div>
        )
      },
    },
    {
      id: 'type',
      header: 'Type',
      cell: ({ row }) => {
        const meta = ORDER_TYPE_META[row.original.type]
        const Icon = meta.icon
        return (
          <span className="inline-flex items-center gap-1.5 text-sm">
            <Icon className="h-4 w-4 text-muted-foreground" />
            {meta.label}
          </span>
        )
      },
    },
    {
      id: 'table',
      header: 'Table',
      cell: ({ row }) =>
        row.original.table_id ? (
          <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            {tableLabel(row.original.table_id)}
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const meta = ORDER_STATUS_META[row.original.status]
        const Icon = meta.icon
        return (
          <Badge className={cn('gap-1 hover:opacity-90', meta.badge)}>
            <Icon className="h-3 w-3" /> {meta.label}
          </Badge>
        )
      },
    },
    {
      accessorKey: 'subtotal_cents',
      header: () => <div className="text-right">Total</div>,
      cell: ({ row }) => (
        <div className="text-right font-medium tabular-nums">
          {formatCents(row.original.subtotal_cents, row.original.currency)}
        </div>
      ),
    },
    {
      id: 'placed_at',
      header: 'Placed',
      cell: ({ row }) => (
        <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
          <Clock className="h-3.5 w-3.5" />
          {formatTime(row.original.placed_at)}
        </span>
      ),
    },
    {
      id: 'go',
      header: '',
      cell: () => <ChevronRight className="h-4 w-4 text-muted-foreground" />,
    },
  ]
}
