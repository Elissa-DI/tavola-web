import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { VenuesScreen } from '@/features/platform'
import { VENUE_STATUSES, type VenueStatus } from '@/features/platform/interfaces'

export const Route = createFileRoute('/admin/_console/venues/')({
  validateSearch: (search): { status?: VenueStatus } => ({
    status: VENUE_STATUSES.find((status) => status === search.status),
  }),
  component: VenuesPage,
})

function VenuesPage() {
  const { status } = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <>
      <Seo title="Venues · Platform" noindex />
      <VenuesScreen
        status={status}
        onStatusChange={(next) =>
          void navigate({ search: { status: next }, replace: true })
        }
      />
    </>
  )
}
