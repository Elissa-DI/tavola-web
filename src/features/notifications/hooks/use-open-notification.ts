import { useNavigate } from '@tanstack/react-router'
import { useCallback } from 'react'

import { useMarkNotificationRead } from './use-notifications'
import type { NotificationItem } from '@/features/notifications/interfaces'

/**
 * Open a notification: mark it read, then follow its WEB link if present.
 * The mobile_link is intentionally ignored on web — it exists for the future
 * client mobile app.
 */
export function useOpenNotification() {
  const navigate = useNavigate()
  const markRead = useMarkNotificationRead()

  return useCallback(
    (item: NotificationItem) => {
      if (!item.read_at) markRead.mutate(item.id)
      if (item.web_link) navigate({ to: item.web_link })
    },
    [markRead, navigate],
  )
}
