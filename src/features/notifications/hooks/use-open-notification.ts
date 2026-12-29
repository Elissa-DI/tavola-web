import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useCallback } from 'react'
import { toast } from 'sonner'

import type { NotificationItem } from '@/features/notifications/interfaces'
import { destinationOf } from '@/features/notifications/lib/destination'
import { useMarkNotificationsRead } from './use-notifications'

/**
 * Open a notification: mark it read, then go to what it is about. When that is
 * already finished, say so instead of leaving people to wonder.
 */
export function useOpenNotification() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { mutate: markRead } = useMarkNotificationsRead()

  return useCallback(
    async (item: NotificationItem) => {
      if (!item.read_at) markRead([item.id])
      const target = await destinationOf(queryClient, item)
      if (!target) return
      await navigate({ to: target.to, search: target.search ?? {} })
      if (target.notice) {
        // One id, so tapping twice does not stack the same message.
        toast.info(target.notice.title, {
          id: `over-${item.id}`,
          description: target.notice.description,
        })
      }
    },
    [markRead, navigate, queryClient],
  )
}
