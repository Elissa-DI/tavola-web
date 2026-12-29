import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { ShiftsScreen } from '@/features/shifts'

export const Route = createFileRoute('/_authenticated/shifts/')({
  component: ShiftsPage,
})

function ShiftsPage() {
  return (
    <>
      <Seo title="Shifts" noindex />
      <ShiftsScreen />
    </>
  )
}
