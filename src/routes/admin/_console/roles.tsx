import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { RolesScreen } from '@/features/platform'

export const Route = createFileRoute('/admin/_console/roles')({
  component: () => (
    <>
      <Seo title="Roles & permissions · Platform" noindex />
      <RolesScreen />
    </>
  ),
})
