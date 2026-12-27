import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { AdminChangePassword } from '@/features/platform'

export const Route = createFileRoute('/admin/change-password')({
  component: () => (
    <>
      <Seo title="Change password · Platform" noindex />
      <AdminChangePassword />
    </>
  ),
})
