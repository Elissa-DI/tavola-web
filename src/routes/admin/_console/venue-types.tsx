import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { VenueTypesScreen } from '@/features/platform'

export const Route = createFileRoute('/admin/_console/venue-types')({
  component: () => (
    <>
      <Seo title="Venue types · Platform" noindex />
      <VenueTypesScreen />
    </>
  ),
})
