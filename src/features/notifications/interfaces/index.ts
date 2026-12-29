/**
 * In-app notification (inbox item). Mirrors tavola-backend
 * internal/domain/notification.go NotificationInbox, EXTENDED with link targets:
 *   - web_link    → a path in this staff web app, e.g. "/orders/<id>"
 *   - mobile_link → a deep link for the future client mobile app, e.g.
 *                   "tavola://orders/<id>"
 * Either may be null when a notification has no actionable destination.
 */
export interface NotificationItem {
  id: string
  venue_id?: string
  user_id?: string
  /** What happened, e.g. "ticket_new". Decides the alert sound. */
  kind?: string
  title: string
  body: string
  read_at?: string | null
  created_at: string
  web_link?: string | null
  mobile_link?: string | null
  metadata?: Record<string, unknown> | null
}

/** A realtime "notification" frame's payload is a NotificationItem. */
export type NotificationEvent = NotificationItem
