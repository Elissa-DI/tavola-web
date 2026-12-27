import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { DashboardScreen } from '@/features/dashboard'

export const Route = createFileRoute('/_authenticated/dashboard')({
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
