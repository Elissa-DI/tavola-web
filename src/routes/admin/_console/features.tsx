import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { FeaturesScreen } from '@/features/platform'

export const Route = createFileRoute('/admin/_console/features')({
  component: () => (
    <>
      <Seo title="Features · Platform" noindex />
      <FeaturesScreen />
    </>
  ),
})
