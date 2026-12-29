import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { AuditsScreen } from '@/features/audit'
import { usePlatformVenues } from '@/features/platform/hooks/use-platform-venues'

export const Route = createFileRoute('/admin/_console/audits')({
  validateSearch: (search): { venue?: string } => ({
    venue: typeof search.venue === 'string' ? search.venue : undefined,
  }),
  component: AuditsPage,
})

function AuditsPage() {
  const { venue } = Route.useSearch()
  const { data: venues } = usePlatformVenues()
  return (
    <>
      <Seo title="Audits · Platform" noindex />
      <AuditsScreen key={venue} source="platform" venues={venues ?? []} initialVenue={venue} />
    </>
  )
}
