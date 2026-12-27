import { useQueryClient, type QueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { toast } from 'sonner'

import { endExpiredSession, getAccessToken, refreshSession } from '@/config/axios.config'
import { useOpenNotification } from '@/features/notifications/hooks/use-open-notification'
import type { NotificationItem } from '@/features/notifications/interfaces'
import { queryKeys } from '@/lib/query-keys'
import { openRealtime } from '@/lib/realtime'
import { SessionEndedError } from '@/lib/session-refresh'
import { useIsAuthenticated, useMustChangePassword } from '@/store/store.hooks'

/** A notification means the data behind its link just changed. */
function refreshLinkedData(queryClient: QueryClient, link?: string | null) {
  const stale = link?.startsWith('/calls')
    ? [queryKeys.orders.calls]
    : link?.startsWith('/orders')
      ? [queryKeys.orders.all, ['tickets']]
      : []
  stale.forEach((queryKey) => void queryClient.invalidateQueries({ queryKey }))
}

/**
 * Mounted in the authenticated layout. Keeps the realtime stream open while the
 * user is signed in, adds incoming notifications to the inbox, and raises a
 * toast whose action follows the notification's web link.
 */
export function NotificationsRealtime() {
  // The backend refuses the stream until a temporary password is changed.
  const signedIn = useIsAuthenticated()
  const mustChange = useMustChangePassword()
  const enabled = signedIn && !mustChange
  const queryClient = useQueryClient()
  const openNotification = useOpenNotification()

  // Latest callback, so a new identity doesn't reopen the socket.
  const openRef = useRef(openNotification)
  useEffect(() => {
    openRef.current = openNotification
  }, [openNotification])

  useEffect(() => {
    if (!enabled) return
    const inbox = queryKeys.notifications.all

    return openRealtime(
      {
        getToken: getAccessToken,
        refreshToken: async (stale) => {
          try {
            return await refreshSession(stale)
          } catch (err) {
            if (err instanceof SessionEndedError) endExpiredSession()
            throw err
          }
        },
      },
      {
        onOpen: () => void queryClient.invalidateQueries({ queryKey: inbox }),
        onMessage: (msg) => {
          if (msg.type !== 'notification' || !msg.data) return
          const item = msg.data as NotificationItem

          // Not loaded yet → the pending fetch will include it. Seeding a
          // one-item list here would hide the rest of the inbox.
          queryClient.setQueryData<NotificationItem[]>(inbox, (old) =>
            !old || old.some((n) => n.id === item.id) ? old : [item, ...old],
          )
          refreshLinkedData(queryClient, item.web_link)

          toast(item.title, {
            id: item.id,
            description: item.body,
            action: item.web_link
              ? { label: 'View', onClick: () => openRef.current(item) }
              : undefined,
          })
        },
      },
    )
  }, [enabled, queryClient])

  return null
}
