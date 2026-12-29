import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { UserDetail } from '@/features/platform'

export const Route = createFileRoute('/admin/_console/users/$userId')({
  component: UserDetailPage,
})

function UserDetailPage() {
  const { userId } = Route.useParams()
  return (
    <>
      <Seo title="User · Platform" noindex />
      <UserDetail key={userId} userId={userId} />
    </>
  )
}
