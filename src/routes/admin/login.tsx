import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { AdminLogin } from '@/features/platform'

export const Route = createFileRoute('/admin/login')({
  component: () => (
    <>
      <Seo title="Platform sign-in" noindex />
      <AdminLogin />
    </>
  ),
})
