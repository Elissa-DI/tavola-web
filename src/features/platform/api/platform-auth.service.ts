import { publicAPI } from '@/config/axios.config'
import type { ApiEnvelope } from '@/features/auth/interfaces'
import type {
  PlatformAuthResult,
  PlatformChangePasswordRequest,
  PlatformLoginRequest,
} from '@/features/platform/interfaces'
import { platformAPI } from './platform-client'
import { unwrap } from './unwrap'

/** Platform admin auth. Token refresh lives in platform-client. */
export const platformAuthService = {
  async login(body: PlatformLoginRequest): Promise<PlatformAuthResult> {
    const res = await publicAPI.post<ApiEnvelope<PlatformAuthResult>>(
      '/platform/auth/login',
      body,
    )
    return unwrap(res.data)
  },

  async logout(): Promise<void> {
    await platformAPI.post('/auth/logout')
  },

  /** Revokes every session of this admin, including the current one. */
  async changePassword(body: PlatformChangePasswordRequest): Promise<void> {
    await platformAPI.post('/auth/change-password', body)
  },
}
