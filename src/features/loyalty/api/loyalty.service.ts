import { authorizedAPI } from '@/config/axios.config'
import type { ApiEnvelope } from '@/features/auth/interfaces'
import type {
  ApplyResult,
  Guest,
  GuestPayload,
  GuestReward,
  LifecycleSettings,
  LoyaltyProgram,
  Promotion,
  ProgramPayload,
  PromotionPayload,
  RedeemResult,
} from '@/features/loyalty/interfaces'

function unwrap<T>(data: ApiEnvelope<T>): T {
  return (data?.data ?? ({} as T)) as T
}

/** Every loyalty HTTP call. The whole surface may answer 402 when the loyalty
 *  feature is not entitled — callers detect that via statusOf(err). */
export const loyaltyService = {
  // ── programs ──
  async listPrograms(): Promise<LoyaltyProgram[]> {
    const res =
      await authorizedAPI.get<ApiEnvelope<{ programs: LoyaltyProgram[] }>>(
        '/loyalty/programs',
      )
    return unwrap(res.data).programs ?? []
  },
  async getProgram(id: string): Promise<LoyaltyProgram> {
    const res = await authorizedAPI.get<ApiEnvelope<LoyaltyProgram>>(
      `/loyalty/programs/${id}`,
    )
    return unwrap(res.data)
  },
  async createProgram(body: ProgramPayload): Promise<LoyaltyProgram> {
    const res = await authorizedAPI.post<ApiEnvelope<LoyaltyProgram>>(
      '/loyalty/programs',
      body,
    )
    return unwrap(res.data)
  },
  async updateProgram(id: string, body: ProgramPayload): Promise<LoyaltyProgram> {
    const res = await authorizedAPI.put<ApiEnvelope<LoyaltyProgram>>(
      `/loyalty/programs/${id}`,
      body,
    )
    return unwrap(res.data)
  },
  async setProgramActive(id: string, active: boolean): Promise<LoyaltyProgram> {
    const res = await authorizedAPI.patch<ApiEnvelope<LoyaltyProgram>>(
      `/loyalty/programs/${id}/active`,
      { active },
    )
    return unwrap(res.data)
  },
  async deleteProgram(id: string): Promise<void> {
    await authorizedAPI.delete(`/loyalty/programs/${id}`)
  },

  // ── promotions ──
  async listPromotions(): Promise<Promotion[]> {
    const res =
      await authorizedAPI.get<ApiEnvelope<{ promotions: Promotion[] }>>(
        '/loyalty/promotions',
      )
    return unwrap(res.data).promotions ?? []
  },
  async createPromotion(body: PromotionPayload): Promise<Promotion> {
    const res = await authorizedAPI.post<ApiEnvelope<Promotion>>(
      '/loyalty/promotions',
      body,
    )
    return unwrap(res.data)
  },
  async updatePromotion(id: string, body: PromotionPayload): Promise<Promotion> {
    const res = await authorizedAPI.put<ApiEnvelope<Promotion>>(
      `/loyalty/promotions/${id}`,
      body,
    )
    return unwrap(res.data)
  },
  async deletePromotion(id: string): Promise<void> {
    await authorizedAPI.delete(`/loyalty/promotions/${id}`)
  },
  /** Apply a coupon code to an unpaid invoice. */
  async applyPromotion(
    invoiceId: string,
    code: string,
    guestId?: string,
  ): Promise<ApplyResult> {
    const res = await authorizedAPI.post<ApiEnvelope<ApplyResult>>(
      '/loyalty/promotions/apply',
      { invoice_id: invoiceId, code, guest_id: guestId || undefined },
    )
    return unwrap(res.data)
  },
  /** Apply the single best eligible automatic discount to an unpaid invoice. */
  async autoDiscount(invoiceId: string, guestId?: string): Promise<ApplyResult> {
    const res = await authorizedAPI.post<ApiEnvelope<ApplyResult>>(
      `/loyalty/invoices/${invoiceId}/auto-discount`,
      { guest_id: guestId || undefined },
    )
    return unwrap(res.data)
  },

  // ── guests ──
  async listGuests(stage?: string): Promise<Guest[]> {
    const res = await authorizedAPI.get<ApiEnvelope<{ guests: Guest[] }>>(
      '/loyalty/guests',
      { params: stage ? { stage } : undefined },
    )
    return unwrap(res.data).guests ?? []
  },
  async getGuest(id: string): Promise<Guest> {
    const res = await authorizedAPI.get<ApiEnvelope<Guest>>(`/loyalty/guests/${id}`)
    return unwrap(res.data)
  },
  async createGuest(body: GuestPayload): Promise<Guest> {
    const res = await authorizedAPI.post<ApiEnvelope<Guest>>('/loyalty/guests', body)
    return unwrap(res.data)
  },
  async updateGuest(id: string, body: GuestPayload): Promise<Guest> {
    const res = await authorizedAPI.put<ApiEnvelope<Guest>>(
      `/loyalty/guests/${id}`,
      body,
    )
    return unwrap(res.data)
  },
  async deleteGuest(id: string): Promise<void> {
    await authorizedAPI.delete(`/loyalty/guests/${id}`)
  },
  async guestRewards(id: string): Promise<GuestReward[]> {
    const res = await authorizedAPI.get<ApiEnvelope<{ rewards: GuestReward[] }>>(
      `/loyalty/guests/${id}/rewards`,
    )
    return unwrap(res.data).rewards ?? []
  },
  async redeem(id: string, programId: string): Promise<RedeemResult> {
    const res = await authorizedAPI.post<ApiEnvelope<RedeemResult>>(
      `/loyalty/guests/${id}/redeem`,
      { program_id: programId },
    )
    return unwrap(res.data)
  },

  // ── settings ──
  async getSettings(): Promise<LifecycleSettings> {
    const res = await authorizedAPI.get<ApiEnvelope<LifecycleSettings>>(
      '/loyalty/settings',
    )
    return unwrap(res.data)
  },
  async saveSettings(body: LifecycleSettings): Promise<LifecycleSettings> {
    const res = await authorizedAPI.put<ApiEnvelope<LifecycleSettings>>(
      '/loyalty/settings',
      body,
    )
    return unwrap(res.data)
  },
}
