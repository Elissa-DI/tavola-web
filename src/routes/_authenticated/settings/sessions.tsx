import { createFileRoute } from '@tanstack/react-router'

import { PageHeader } from '@/components/page-header'
import { Seo } from '@/components/seo'
import { SessionsView } from '@/features/auth/components/sessions-view'

export const Route = createFileRoute('/_authenticated/settings/sessions')({
  component: SessionsPage,
})

function SessionsPage() {
  return (
    <div className="space-y-6">
      <Seo title="Active sessions" noindex />
      <PageHeader
        title="Active sessions"
        description="Devices signed in to your account."
      />
      <SessionsView />
    </div>
  )
}
