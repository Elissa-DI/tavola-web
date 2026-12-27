import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { SubscriptionsScreen } from '@/features/platform'
import {
  SUBSCRIPTION_STATES,
  type SubscriptionState,
} from '@/features/platform/interfaces'

export const Route = createFileRoute('/admin/_console/subscriptions')({
  validateSearch: (search): { state?: SubscriptionState } => ({
    state: SUBSCRIPTION_STATES.find((state) => state === search.state),
  }),
  component: SubscriptionsPage,
})

function SubscriptionsPage() {
  const { state } = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <>
      <Seo title="Subscriptions · Platform" noindex />
      <SubscriptionsScreen
        state={state}
        onStateChange={(next) => void navigate({ search: { state: next }, replace: true })}
      />
    </>
  )
}
