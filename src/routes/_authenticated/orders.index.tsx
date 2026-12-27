import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { OrdersScreen } from '@/features/orders'

export const Route = createFileRoute('/_authenticated/orders/')({
  component: OrdersPage,
})

function OrdersPage() {
  return (
    <>
      <Seo title="Orders" noindex />
      <OrdersScreen />
    </>
  )
}
