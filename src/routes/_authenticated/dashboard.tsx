import { createFileRoute, redirect } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { DashboardScreen } from '@/features/dashboard'
import { getStoredPermissions, homePath } from '@/lib/access-control'

export const Route = createFileRoute('/_authenticated/dashboard')({
  // Signing in lands here; people on the floor go straight to their work.
  beforeLoad: () => {
    const home = homePath(getStoredPermissions())
    if (home !== '/dashboard') throw redirect({ to: home, replace: true })
  },
  component: DashboardPage,
})

function DashboardPage() {
  return (
    <>
      <Seo title="Dashboard" noindex />
      <DashboardScreen />
    </>
  )
}
