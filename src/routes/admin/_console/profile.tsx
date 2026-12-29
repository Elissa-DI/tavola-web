import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { AdminProfile } from '@/features/platform'

export const Route = createFileRoute('/admin/_console/profile')({
  component: () => (
    <>
      <Seo title="Your profile · Platform" noindex />
      <AdminProfile />
    </>
  ),
})
