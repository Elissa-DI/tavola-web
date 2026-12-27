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

  async markRead(id: string): Promise<void> {
    await authorizedAPI.post(`/me/notifications/${id}/read`)
  },
}
