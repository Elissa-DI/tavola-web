import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { PackagesScreen } from '@/features/platform'

export const Route = createFileRoute('/admin/_console/packages/')({
  component: () => (
    <>
      <Seo title="Packages · Platform" noindex />
      <PackagesScreen />
    </>
  ),
})
