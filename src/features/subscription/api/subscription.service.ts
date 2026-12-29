import { authorizedAPI } from '@/config/axios.config'
import type { ApiEnvelope } from '@/features/auth/interfaces'
import type {
  CheckoutRequest,
  ConfirmPaymentRequest,
  OwnerEntitlements,
  PlanCatalog,
  PlanChoice,
  PlanQuote,
  SubscriptionPayment,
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

  async plans(): Promise<PlanCatalog> {
    const res = await authorizedAPI.get<ApiEnvelope<PlanCatalog>>('/subscription/plans')
    return unwrap(res.data)
  },

  async quote(params: PlanChoice): Promise<PlanQuote> {
    const res = await authorizedAPI.get<ApiEnvelope<PlanQuote>>('/subscription/quote', { params })
    return unwrap(res.data)
  },

  /** Starts a payment. The server sets the price; nothing is charged yet. */
  async checkout(body: CheckoutRequest): Promise<SubscriptionPayment> {
    const res = await authorizedAPI.post<ApiEnvelope<SubscriptionPayment>>(
      '/subscription/checkout',
      body,
    )
    return unwrap(res.data)
  },

  async confirmPayment(id: string, body: ConfirmPaymentRequest): Promise<SubscriptionPayment> {
    const res = await authorizedAPI.post<ApiEnvelope<SubscriptionPayment>>(
      `/subscription/payments/${id}/confirm`,
      body,
    )
    return unwrap(res.data)
  },

  async payments(): Promise<SubscriptionPayment[]> {
    const res = await authorizedAPI.get<ApiEnvelope<{ payments: SubscriptionPayment[] | null }>>(
      '/subscription/payments',
    )
    return unwrap(res.data).payments ?? []
  },

  async scheduleChange(body: PlanChoice): Promise<void> {
    await authorizedAPI.put('/subscription/scheduled-change', body)
  },

  async cancelScheduledChange(): Promise<void> {
    await authorizedAPI.delete('/subscription/scheduled-change')
  },
}
