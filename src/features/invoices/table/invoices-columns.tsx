import type { ColumnDef } from '@tanstack/react-table'
import { Eye, Hash } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { InvoiceStatusBadge } from '@/features/invoices/components/invoice-status-badge'
import { formatCents, formatDateTime } from '@/features/invoices/format'
import { balanceOf } from '@/features/invoices/table/invoices-filters'
import type { Invoice } from '@/features/invoices/interfaces'

/**
 * Column defs for the shared <DataTable>. `onView` wires the row-action icon
 * button; the table's own onRowClick handles whole-row navigation.
 */
export function invoiceColumns(onView: (id: string) => void): ColumnDef<Invoice>[] {
  return [
    {
      accessorKey: 'number',
      header: 'Number',
      cell: ({ row }) => {
        const inv = row.original
        return (
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Hash className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="font-medium">{inv.number}</div>
              {inv.order_id && (
                <div className="truncate text-xs text-muted-foreground">
                  Order {inv.order_id.slice(0, 8)}
                </div>
              )}
            </div>
          </div>
        )
      },
    },
    {
      id: 'guest',
      header: 'Guest',
      accessorFn: (inv) => inv.guest_name ?? '',
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {row.original.guest_name || '—'}
        </span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => <InvoiceStatusBadge status={row.original.status} />,
    },
    {
      id: 'total',
      header: () => <div className="text-right">Total</div>,
      accessorFn: (inv) => inv.total_cents,
      cell: ({ row }) => (
        <div className="text-right tabular-nums">
          {formatCents(row.original.total_cents, row.original.currency)}
        </div>
      ),
    },
    {
      id: 'balance',
      header: () => <div className="text-right">Balance</div>,
      cell: ({ row }) => {
        const inv = row.original
        return (
          <div className="text-right tabular-nums">
            {formatCents(balanceOf(inv), inv.currency)}
          </div>
        )
      },
    },
    {
      accessorKey: 'issued_at',
      header: 'Issued',
      cell: ({ row }) => (
        <span className="hidden text-muted-foreground sm:inline">
          {formatDateTime(row.original.issued_at)}
        </span>
      ),
    },
    {
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <Button
            size="icon"
            variant="ghost"
            aria-label={`Open invoice ${row.original.number}`}
            onClick={(e) => {
              e.stopPropagation()
              onView(row.original.id)
            }}
          >
            <Eye className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ]
}
