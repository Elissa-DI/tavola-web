import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { StationsScreen } from '@/features/stations'

export const Route = createFileRoute('/_authenticated/stations')({
  component: StationsPage,
})

function StationsPage() {
  return (
    <>
      <Seo title="Stations" noindex />
      <StationsScreen />
    </>
  )
}
