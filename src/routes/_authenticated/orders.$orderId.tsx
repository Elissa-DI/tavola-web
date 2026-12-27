import { createFileRoute, useParams } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { OrderDetail } from '@/features/orders'

export const Route = createFileRoute('/_authenticated/orders/$orderId')({
  component: OrderDetailPage,
})

function OrderDetailPage() {
  const { orderId } = useParams({ from: '/_authenticated/orders/$orderId' })
  return (
    <>
      <Seo title="Order" noindex />
      <OrderDetail orderId={orderId} />
    </>
  )
}
