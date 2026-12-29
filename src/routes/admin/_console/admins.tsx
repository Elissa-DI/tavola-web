import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { AdminsScreen } from '@/features/platform'

export const Route = createFileRoute('/admin/_console/admins')({
  component: () => (
    <>
      <Seo title="Platform admins · Platform" noindex />
      <AdminsScreen />
    </>
  ),
})
