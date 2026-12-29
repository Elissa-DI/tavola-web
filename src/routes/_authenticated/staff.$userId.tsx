import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { StaffDetailScreen } from '@/features/staff'

export const Route = createFileRoute('/_authenticated/staff/$userId')({
  component: StaffPersonPage,
})

function StaffPersonPage() {
  const { userId } = Route.useParams()
  return (
    <>
      <Seo title="Staff member" noindex />
      <StaffDetailScreen key={userId} userId={userId} />
    </>
  )
}
