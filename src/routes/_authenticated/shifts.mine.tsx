import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { MyShiftsScreen } from '@/features/shifts'

export const Route = createFileRoute('/_authenticated/shifts/mine')({
  component: MyShiftsPage,
})

function MyShiftsPage() {
  return (
    <>
      <Seo title="My Shifts" noindex />
      <MyShiftsScreen />
    </>
  )
}
