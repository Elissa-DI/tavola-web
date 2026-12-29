import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { DeletedVenuesScreen } from '@/features/platform'

export const Route = createFileRoute('/admin/_console/venues/deleted')({
  component: () => (
    <>
      <Seo title="Deleted venues · Platform" noindex />
      <DeletedVenuesScreen />
    </>
  ),
})
