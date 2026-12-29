import { authorizedAPI } from '@/config/axios.config'
import type { ApiEnvelope } from '@/features/auth/interfaces'
import type { PayTiming, VenueSettings } from '../interfaces'

export const venueSettingsService = {
  async get(): Promise<VenueSettings> {
    const res = await authorizedAPI.get<ApiEnvelope<VenueSettings>>('/venue/settings')
    return res.data.data as VenueSettings
  },

  async setPayTiming(pay_timing: PayTiming): Promise<VenueSettings> {
    const res = await authorizedAPI.put<ApiEnvelope<VenueSettings>>(
      '/venue/settings/pay-timing',
      { pay_timing },
    )
    return res.data.data as VenueSettings
  },
}
