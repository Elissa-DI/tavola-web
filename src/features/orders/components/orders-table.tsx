import { useMemo } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { ReceiptText } from 'lucide-react'

import { DataTable } from '@/components/data-table'
import { getApiErrorMessage } from '@/lib/api-error'
import type { useOrders } from '../hooks/use-orders'
import { ORDER_COLUMNS } from '../table/order-columns'
import { ORDER_SORTS, orderFilters } from '../table/order-filters'

export function OrdersTable({ query }: { query: ReturnType<typeof useOrders> }) {
  const navigate = useNavigate()
  const orders = useMemo(() => query.data ?? [], [query.data])
  const filters = useMemo(() => orderFilters(orders), [orders])

  return (
    <DataTable
      columns={ORDER_COLUMNS}
      data={orders}
      loading={query.isLoading}
      searchColumn="code"
      searchPlaceholder="Search a table, guest or code"
      filters={filters}
      sorts={ORDER_SORTS}
      onRowClick={(order) =>
        void navigate({ to: '/orders/$orderId', params: { orderId: order.id } })
      }
      emptyState={
        <div className="flex h-40 flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
          <ReceiptText className="h-6 w-6" />
          {query.isError
            ? getApiErrorMessage(query.error, 'Could not load orders')
            : 'No orders yet. The first one shows up here.'}
        </div>
      }
    />
  )
}
