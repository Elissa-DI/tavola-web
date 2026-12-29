import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { OrderNew } from '@/features/orders'

export const Route = createFileRoute('/_authenticated/orders/new')({
  // ?table=<id> starts the order at that table.
  validateSearch: (search: Record<string, unknown>): { table?: string } =>
    typeof search.table === 'string' ? { table: search.table } : {},
  component: OrderNewPage,
})

function OrderNewPage() {
  const { table } = Route.useSearch()
  return (
    <>
      <Seo title="New order" noindex />
      <OrderNew tableId={table} />
    </>
  )
}
