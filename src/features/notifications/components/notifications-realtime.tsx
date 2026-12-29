import { useQueryClient, type QueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { toast } from 'sonner'

import { endExpiredSession, getAccessToken, refreshSession } from '@/config/axios.config'
import { useOpenNotification } from '@/features/notifications/hooks/use-open-notification'
import { alertFor, startAlerts } from '@/features/notifications/lib/alert-sounds'
import type { NotificationItem } from '@/features/notifications/interfaces'
import { notificationsService } from '@/features/notifications/api/notifications.service'
import { queryKeys } from '@/lib/query-keys'
import { openRealtime } from '@/lib/realtime'
import { SessionEndedError } from '@/lib/session-refresh'
import { useIsAuthenticated, useMustChangePassword } from '@/store/store.hooks'

/** How many notifications missed while offline are announced one by one. */
const MOST_MISSED = 3

/** Orders drive tickets, table states and bills, so they go stale together. */
function refreshOrders(queryClient: QueryClient) {
  const { orders, tables, invoices } = queryKeys
  for (const queryKey of [orders.all, orders.allTickets, tables.all, invoices.all]) {
    void queryClient.invalidateQueries({ queryKey })
  }
}

function refreshCalls(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: queryKeys.orders.calls })
}

/** A notification means the data behind its link just changed. */
function refreshLinkedData(queryClient: QueryClient, link?: string | null) {
  if (link?.startsWith('/calls')) refreshCalls(queryClient)
  if (link?.startsWith('/orders') || link?.startsWith('/board')) refreshOrders(queryClient)
}

/**
 * Mounted in the authenticated layout. Keeps the realtime stream open while the
 * user is signed in, adds incoming notifications to the inbox, and raises a
 * toast whose action follows the notification's web link, with a sound that says
 * what happened.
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
    const stopAlerts = startAlerts()

    const raise = (item: NotificationItem) =>
      toast(item.title, {
        id: item.id,
        description: item.body,
        action: item.web_link
          ? { label: 'View', onClick: () => void openRef.current(item) }
          : undefined,
      })

    // An order sent while the connection was down must still be heard.
    const catchUp = async () => {
      const before = queryClient.getQueryData<NotificationItem[]>(inbox)
      if (!before) return queryClient.invalidateQueries({ queryKey: inbox })
      const known = new Set(before.map((n) => n.id))
      const now = await queryClient.fetchQuery({
        queryKey: inbox,
        queryFn: notificationsService.list,
        staleTime: 0,
      })
      const missed = now.filter((n) => !known.has(n.id) && !n.read_at).slice(0, MOST_MISSED)
      for (const item of missed.reverse()) {
        raise(item)
        alertFor(item)
      }
    }

    const stopStream = openRealtime(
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
        onOpen: () => {
          catchUp().catch(() => queryClient.invalidateQueries({ queryKey: inbox }))
          refreshOrders(queryClient)
          refreshCalls(queryClient)
        },
        onMessage: (msg) => {
          if (msg.type === 'orders.changed') return refreshOrders(queryClient)
          if (msg.type === 'calls.changed') return refreshCalls(queryClient)
          if (msg.type !== 'notification' || !msg.data) return
          const item = msg.data as NotificationItem

          // Not loaded yet → the pending fetch will include it. Seeding a
          // one-item list here would hide the rest of the inbox.
          queryClient.setQueryData<NotificationItem[]>(inbox, (old) =>
            !old || old.some((n) => n.id === item.id) ? old : [item, ...old],
          )
          refreshLinkedData(queryClient, item.web_link)

          raise(item)
          alertFor(item)
        },
      },
    )
    return () => {
      stopStream()
      stopAlerts()
    }
  }, [enabled, queryClient])

  return null
}
