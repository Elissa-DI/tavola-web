import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { CallsScreen } from '@/features/orders'

export const Route = createFileRoute('/_authenticated/calls')({
  component: CallsPage,
})

function CallsPage() {
  return (
    <>
      <Seo title="Waiter calls" noindex />
      <CallsScreen />
    </>
  )
}
