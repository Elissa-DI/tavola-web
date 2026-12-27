import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { VenueDetail } from '@/features/platform'

export const Route = createFileRoute('/admin/_console/venues/$venueId')({
  component: VenueDetailPage,
})

function VenueDetailPage() {
  const { venueId } = Route.useParams()
  return (
    <>
      <Seo title="Venue · Platform" noindex />
      <VenueDetail key={venueId} venueId={venueId} />
    </>
  )
}
