import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { LoyaltyScreen } from '@/features/loyalty'

export const Route = createFileRoute('/_authenticated/loyalty')({
  component: LoyaltyPage,
})

function LoyaltyPage() {
  return (
    <>
      <Seo title="Loyalty" noindex />
      <LoyaltyScreen />
    </>
  )
}
