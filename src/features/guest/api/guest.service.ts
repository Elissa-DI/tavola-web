import { publicAPI } from '@/config/axios.config'
import type { ApiEnvelope } from '@/features/auth/interfaces'
import type {
  CallWaiterResult,
  GuestMenu,
  GuestOrderPayload,
  GuestTable,
  TrackedOrder,
} from '../interfaces'

/** Phones on venue Wi-Fi stall often; fail in time to offer a retry. */
const TIMEOUT_MS = 15_000

const venuePath = (slug: string) => `/public/venues/${encodeURIComponent(slug)}`
const tablePath = (slug: string, code: string) =>
  `${venuePath(slug)}/tables/${encodeURIComponent(code)}`

/** A 200 without a payload (e.g. a captive portal page) is a failure too. */
function unwrap<T>(envelope: ApiEnvelope<T> | undefined): T {
  if (!envelope?.data) throw new Error('Unexpected response from the server')
  return envelope.data
}

/** The anonymous guest surface behind a table's QR code. */
export const guestService = {
  async menu(slug: string, signal?: AbortSignal): Promise<GuestMenu> {
    const res = await publicAPI.get<ApiEnvelope<GuestMenu>>(`${venuePath(slug)}/menu`, {
      signal,
      timeout: TIMEOUT_MS,
    })
    const menu = unwrap(res.data)
    return { ...menu, categories: menu.categories ?? [] }
  },

  async table(slug: string, code: string, signal?: AbortSignal): Promise<GuestTable> {
    const res = await publicAPI.get<ApiEnvelope<GuestTable>>(tablePath(slug, code), {
      signal,
      timeout: TIMEOUT_MS,
    })
    return unwrap(res.data)
  },

  async callWaiter(slug: string, code: string, note: string): Promise<CallWaiterResult> {
    const res = await publicAPI.post<ApiEnvelope<CallWaiterResult>>(
      `${tablePath(slug, code)}/call-waiter`,
      note ? { note } : {},
      { timeout: TIMEOUT_MS },
    )
    return unwrap(res.data)
  },

  async placeOrder(slug: string, code: string, body: GuestOrderPayload): Promise<TrackedOrder> {
    const res = await publicAPI.post<ApiEnvelope<TrackedOrder>>(
      `${tablePath(slug, code)}/orders`,
      body,
      { timeout: TIMEOUT_MS },
    )
    return unwrap(res.data)
  },

  async trackOrder(slug: string, token: string, signal?: AbortSignal): Promise<TrackedOrder> {
    const res = await publicAPI.get<ApiEnvelope<TrackedOrder>>(
      `${venuePath(slug)}/orders/${encodeURIComponent(token)}`,
      { signal, timeout: TIMEOUT_MS },
    )
    return unwrap(res.data)
  },
}
