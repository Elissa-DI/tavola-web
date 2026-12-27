import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { PackageDetail } from '@/features/platform'

export const Route = createFileRoute('/admin/_console/packages/$packageId')({
  component: PackageDetailPage,
})

function PackageDetailPage() {
  const { packageId } = Route.useParams()
  return (
    <>
      <Seo title="Package · Platform" noindex />
      <PackageDetail key={packageId} packageId={packageId} />
    </>
  )
}
