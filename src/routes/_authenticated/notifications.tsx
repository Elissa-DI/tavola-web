import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { NotificationsScreen } from '@/features/notifications'

export const Route = createFileRoute('/_authenticated/notifications')({
  component: NotificationsPage,
})

function NotificationsPage() {
  return (
    <>
      <Seo title="Notifications" noindex />
      <NotificationsScreen />
    </>
  )
}
