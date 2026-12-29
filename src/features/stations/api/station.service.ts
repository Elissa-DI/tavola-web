import { authorizedAPI } from '@/config/axios.config'
import type { ApiEnvelope } from '@/features/auth/interfaces'
import type { Station, StationPayload, StationStaff } from '../interfaces'

function unwrap<T>(data: ApiEnvelope<T>): T {
  return (data?.data ?? ({} as T)) as T
}

export const stationService = {
  async list(): Promise<Station[]> {
    const res =
      await authorizedAPI.get<ApiEnvelope<{ stations: Station[] }>>('/stations')
    return unwrap(res.data).stations ?? []
  },

  async create(body: StationPayload): Promise<Station> {
    const res = await authorizedAPI.post<ApiEnvelope<Station>>('/stations', body)
    return unwrap(res.data)
  },

  async update(id: string, body: StationPayload): Promise<Station> {
    const res = await authorizedAPI.put<ApiEnvelope<Station>>(
      `/stations/${id}`,
      body,
    )
    return unwrap(res.data)
  },

  async staffOptions(): Promise<StationStaff[]> {
    const res =
      await authorizedAPI.get<ApiEnvelope<{ staff: StationStaff[] }>>('/stations/staff-options')
    return unwrap(res.data).staff ?? []
  },

  async setStaff(id: string, user_ids: string[]): Promise<StationStaff[]> {
    const res = await authorizedAPI.put<ApiEnvelope<{ staff: StationStaff[] }>>(
      `/stations/${id}/staff`,
      { user_ids },
    )
    return unwrap(res.data).staff ?? []
  },

  async remove(id: string): Promise<void> {
    await authorizedAPI.delete(`/stations/${id}`)
  },
}
