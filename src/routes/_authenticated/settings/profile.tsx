import { createFileRoute } from '@tanstack/react-router'

import { PageHeader } from '@/components/page-header'
import { Seo } from '@/components/seo'
import { ProfileView } from '@/features/auth/components/profile-view'

export const Route = createFileRoute('/_authenticated/settings/profile')({
  component: ProfilePage,
})

function ProfilePage() {
  return (
    <div className="space-y-6">
      <Seo title="Profile" noindex />
      <PageHeader
        title="Profile"
        description="Your name, sign-in address and account."
      />
      <ProfileView />
    </div>
  )
}
