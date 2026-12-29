import { useEffect, useRef, useState } from 'react'

import type { NotificationItem } from '@/features/notifications/interfaces'
import { useMarkNotificationsRead } from './use-notifications'

/**
 * Being shown is being read. While `showing`, unread notifications are marked
 * read, and the returned ids are the ones to highlight as new for this visit.
 */
export function useSeen(items: NotificationItem[], showing: boolean): ReadonlySet<string> {
  const { mutate: markRead } = useMarkNotificationsRead()
  const [fresh, setFresh] = useState<ReadonlySet<string>>(new Set())
  // Asked for once each, so a failing request is not repeated for ever.
  const asked = useRef(new Set<string>())

  useEffect(() => {
    if (!showing) {
      setFresh(new Set())
      asked.current.clear()
      return
    }
    const ids = items.filter((n) => !n.read_at && !asked.current.has(n.id)).map((n) => n.id)
    if (ids.length === 0) return
    ids.forEach((id) => asked.current.add(id))
    setFresh((prev) => new Set([...prev, ...ids]))
    markRead(ids)
  }, [items, showing, markRead])

  return fresh
}
