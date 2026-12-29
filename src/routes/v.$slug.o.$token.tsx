import { createFileRoute } from '@tanstack/react-router'

import { OrderTrackingPage } from '@/features/guest'

/** A guest's order. The token in the address is the only key to it. */
export const Route = createFileRoute('/v/$slug/o/$token')({
  component: TrackOrderRoute,
})

function TrackOrderRoute() {
  const { slug, token } = Route.useParams()
  return <OrderTrackingPage key={token} slug={slug} token={token} />
}
