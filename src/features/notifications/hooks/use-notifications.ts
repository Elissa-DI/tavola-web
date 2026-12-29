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

/** Marks notifications read at once on screen, then on the server. */
export function useMarkNotificationsRead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (ids: string[]) => notificationsService.markRead(ids),
    onMutate: async (ids) => {
      await qc.cancelQueries({ queryKey: queryKeys.notifications.all })
      const now = new Date().toISOString()
      qc.setQueryData<NotificationItem[]>(queryKeys.notifications.all, (old) =>
        old?.map((n) => (ids.includes(n.id) && !n.read_at ? { ...n, read_at: now } : n)),
      )
    },
    // Also puts the truth back when the request failed.
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.notifications.all }),
  })
}
