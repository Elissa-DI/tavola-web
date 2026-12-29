import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { UsersScreen } from '@/features/platform'

export const Route = createFileRoute('/admin/_console/users/')({
  validateSearch: (search): { venue?: string } => ({
    venue: typeof search.venue === 'string' ? search.venue : undefined,
  }),
  component: UsersPage,
})

function UsersPage() {
  const { venue } = Route.useSearch()
  return (
    <>
      <Seo title="Users · Platform" noindex />
      <UsersScreen key={venue} initialVenue={venue} />
    </>
  )
}
