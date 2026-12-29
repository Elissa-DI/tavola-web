import type { ColumnDef } from '@tanstack/react-table'
import { ChevronRight, Clock, Smartphone } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { Order } from '../interfaces'
import { formatCents, formatTime, orderCode, placeOf } from '../lib/format'
import { ORDER_TYPE_META, orderStatusMeta } from '../lib/status'

/** TanStack column defs for the orders DataTable. */
export const ORDER_COLUMNS: ColumnDef<Order>[] = [
  {
    // Everything a person might type to find an order.
    id: 'code',
    header: 'Order',
    accessorFn: (o) =>
      [orderCode(o.id), o.guest_name, o.guest_phone, placeOf(o), o.created_by_name, ...(o.station_names ?? [])].join(' '),
    cell: ({ row: { original: o } }) => (
      <div className="space-y-0.5">
        <div className="font-medium">{placeOf(o)}</div>
        <div className="text-xs tabular-nums text-muted-foreground">
          {orderCode(o.id)}
          {o.table_label && o.guest_name && ` · ${o.guest_name}`}
        </div>
      </div>
    ),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const meta = orderStatusMeta(row.original)
      return (
        <Badge className={cn('gap-1 whitespace-nowrap hover:opacity-90', meta.badge)}>
          <meta.icon className="h-3 w-3" /> {meta.label}
        </Badge>
      )
    },
  },
  {
    accessorKey: 'type',
    header: 'Type',
    cell: ({ row }) => {
      const meta = ORDER_TYPE_META[row.original.type]
      return (
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm">
          <meta.icon className="h-4 w-4 text-muted-foreground" />
          {meta.label}
        </span>
      )
    },
  },
  {
    id: 'stations',
    header: 'Stations',
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {(row.original.station_names ?? []).join(', ') || 'None'}
      </span>
    ),
  },
  {
    id: 'placed_by',
    header: 'Placed by',
    cell: ({ row: { original: o } }) =>
      o.source === 'guest' ? (
        <Badge variant="outline" className="gap-1 font-normal">
          <Smartphone className="h-3 w-3" /> Guest
        </Badge>
      ) : (
        <span className="text-sm">{o.created_by_name || 'Former staff'}</span>
      ),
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
    accessorKey: 'placed_at',
    header: 'Placed',
    cell: ({ row }) => (
      <span className="inline-flex items-center gap-1 whitespace-nowrap text-sm text-muted-foreground">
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
