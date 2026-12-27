import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { OverviewScreen } from '@/features/platform'

export const Route = createFileRoute('/admin/_console/')({
  component: () => (
    <>
      <Seo title="Overview · Platform" noindex />
      <OverviewScreen />
    </>
  ),
})
