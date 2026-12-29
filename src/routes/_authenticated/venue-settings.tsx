import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { VenueSettingsScreen } from '@/features/venue-settings'

export const Route = createFileRoute('/_authenticated/venue-settings')({
  component: VenueSettingsPage,
})

function VenueSettingsPage() {
  return (
    <>
      <Seo title="Venue settings" noindex />
      <VenueSettingsScreen />
    </>
  )
}
