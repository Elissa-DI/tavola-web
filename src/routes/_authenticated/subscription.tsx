import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { SubscriptionScreen } from '@/features/subscription'

export const Route = createFileRoute('/_authenticated/subscription')({
  component: SubscriptionPage,
})

function SubscriptionPage() {
  return (
    <>
      <Seo title="Subscription" noindex />
      <SubscriptionScreen />
    </>
  )
}
