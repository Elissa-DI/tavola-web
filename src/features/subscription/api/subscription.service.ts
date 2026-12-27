import { authorizedAPI } from '@/config/axios.config'
import type { ApiEnvelope } from '@/features/auth/interfaces'
import type {
  OwnerEntitlements,
  ToggleFeatureRequest,
} from '@/features/subscription/interfaces'

function unwrap<T>(data: ApiEnvelope<T>): T {
  return (data?.data ?? ({} as T)) as T
}

export const subscriptionService = {
  async get(): Promise<OwnerEntitlements> {
    const res = await authorizedAPI.get<ApiEnvelope<OwnerEntitlements>>('/subscription')
    return unwrap(res.data)
  },

  async toggle(body: ToggleFeatureRequest): Promise<OwnerEntitlements> {
    const res = await authorizedAPI.post<ApiEnvelope<OwnerEntitlements>>(
      '/subscription/toggle',
      body,
    )
    return unwrap(res.data)
  },
}
