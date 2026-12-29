import { authorizedAPI } from '@/config/axios.config'
import type { ApiEnvelope } from '@/features/auth/interfaces'
import type {
  StarterKind,
  StarterPayload,
  StarterResult,
  StarterSuggestions,
} from '../interfaces'

export const starterService = {
  async suggest(kind: StarterKind): Promise<StarterSuggestions> {
    const res = await authorizedAPI.get<ApiEnvelope<StarterSuggestions>>(`/starter/${kind}`)
    return res.data.data ?? { kind, existing: 0, rows: [] }
  },

  async fill(kind: StarterKind, body: StarterPayload): Promise<StarterResult> {
    const res = await authorizedAPI.post<ApiEnvelope<StarterResult>>(`/starter/${kind}`, body)
    return res.data.data ?? { created: 0, dishes: 0 }
  },
}
