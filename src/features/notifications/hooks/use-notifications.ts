import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { queryKeys } from '@/lib/query-keys'
import { notificationsService } from '@/features/notifications/api/notifications.service'
import type { NotificationItem } from '@/features/notifications/interfaces'

export function useNotifications() {
  return useQuery({
    queryKey: queryKeys.notifications.all,
    queryFn: notificationsService.list,
    staleTime: 30_000,
  })
}

export function useUnreadCount(): number {
  const { data } = useNotifications()
  return (data ?? []).filter((n) => !n.read_at).length
}

export function useMarkNotificationRead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => notificationsService.markRead(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: queryKeys.notifications.all })
      const prev = qc.getQueryData<NotificationItem[]>(queryKeys.notifications.all)
      qc.setQueryData<NotificationItem[]>(queryKeys.notifications.all, (old) =>
        (old ?? []).map((n) =>
          n.id === id ? { ...n, read_at: new Date().toISOString() } : n,
        ),
      )
      return { prev }
    },
    onError: (_e, _id, ctx) => {
      if (ctx?.prev) qc.setQueryData(queryKeys.notifications.all, ctx.prev)
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.notifications.all })
    },
  })
}
