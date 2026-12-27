import { createFileRoute } from '@tanstack/react-router'

import { GuestMenuPage } from '@/features/guest'

/** A venue's public menu. Titles depend on the venue, so <Seo> lives in the page. */
export const Route = createFileRoute('/v/$slug/')({
  component: VenueMenuRoute,
})

function VenueMenuRoute() {
  const { slug } = Route.useParams()
  return <GuestMenuPage key={slug} slug={slug} />
}
