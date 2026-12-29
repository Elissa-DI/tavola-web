import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { StaffScreen } from '@/features/staff'

export const Route = createFileRoute('/_authenticated/staff/')({
  component: StaffPage,
})

function StaffPage() {
  return (
    <>
      <Seo title="Staff & Roles" noindex />
      <StaffScreen />
    </>
  )
}
