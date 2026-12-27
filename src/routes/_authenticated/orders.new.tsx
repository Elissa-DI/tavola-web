import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { OrderNew } from '@/features/orders'

export const Route = createFileRoute('/_authenticated/orders/new')({
  component: OrderNewPage,
})

function OrderNewPage() {
  return (
    <>
      <Seo title="New order" noindex />
      <OrderNew />
    </>
  )
}
