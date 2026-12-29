import { authorizedAPI } from '@/config/axios.config'
import type { ApiEnvelope } from '@/features/auth/interfaces'
import type { NotificationItem } from '@/features/notifications/interfaces'

export const notificationsService = {
  async list(): Promise<NotificationItem[]> {
    const res = await authorizedAPI.get<ApiEnvelope<NotificationItem[]>>(
      '/me/notifications',
      { params: { limit: 100 } }, // the backend's maximum
    )
    return res.data?.data ?? []
  },

  /** At most 100 at a time, which is also the most the inbox holds. */
  async markRead(ids: string[]): Promise<void> {
    await authorizedAPI.post('/me/notifications/read', { ids: ids.slice(0, 100) })
  },
}
