import { createFileRoute } from '@tanstack/react-router'

import { PageHeader } from '@/components/page-header'
import { Seo } from '@/components/seo'
import { SecurityView } from '@/features/auth/components/security-view'

export const Route = createFileRoute('/_authenticated/settings/security')({
  component: SecurityPage,
})

function SecurityPage() {
  return (
    <div className="space-y-6">
      <Seo title="Security" noindex />
      <PageHeader
        title="Security"
        description="Password and multi-factor authentication."
      />
      <SecurityView />
    </div>
  )
}
