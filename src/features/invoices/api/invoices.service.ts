import { authorizedAPI } from '@/config/axios.config'
import type { ApiEnvelope } from '@/features/auth/interfaces'
import type {
  CreateInvoiceRequest,
  Invoice,
  InvoiceStatus,
  PayRequest,
  RefundRequest,
  SetChargesRequest,
} from '@/features/invoices/interfaces'

function unwrap<T>(data: ApiEnvelope<T>): T {
  return (data?.data ?? ({} as T)) as T
}

export interface InvoiceListFilter {
  status?: InvoiceStatus | ''
}

/** Every invoice HTTP call. Components compose these through the hooks layer. */
export const invoiceService = {
  async list(filter: InvoiceListFilter = {}): Promise<Invoice[]> {
    const res = await authorizedAPI.get<ApiEnvelope<{ invoices: Invoice[] }>>(
      '/invoices',
      { params: filter.status ? { status: filter.status } : undefined },
    )
    return unwrap(res.data)?.invoices ?? []
  },

  async get(id: string): Promise<Invoice> {
    const res = await authorizedAPI.get<ApiEnvelope<Invoice>>(`/invoices/${id}`)
    return unwrap(res.data)
  },

  async create(body: CreateInvoiceRequest): Promise<Invoice> {
    const res = await authorizedAPI.post<ApiEnvelope<Invoice>>('/invoices', body)
    return unwrap(res.data)
  },

  async setCharges(id: string, body: SetChargesRequest): Promise<Invoice> {
    const res = await authorizedAPI.patch<ApiEnvelope<Invoice>>(
      `/invoices/${id}/charges`,
      body,
    )
    return unwrap(res.data)
  },

  async void(id: string): Promise<Invoice> {
    const res = await authorizedAPI.post<ApiEnvelope<Invoice>>(`/invoices/${id}/void`)
    return unwrap(res.data)
  },

  async pay(id: string, body: PayRequest): Promise<Invoice> {
    const res = await authorizedAPI.post<ApiEnvelope<Invoice>>(
      `/invoices/${id}/pay`,
      body,
    )
    return unwrap(res.data)
  },

  async refund(id: string, body: RefundRequest): Promise<Invoice> {
    const res = await authorizedAPI.post<ApiEnvelope<Invoice>>(
      `/invoices/${id}/refund`,
      body,
    )
    return unwrap(res.data)
  },

  async sendReceipt(id: string, email?: string): Promise<void> {
    await authorizedAPI.post(`/invoices/${id}/receipt`, email ? { email } : {})
  },

  /**
   * Fetch the receipt PDF with the bearer token and save it. Saved rather than
   * opened in a tab, because browsers block a tab opened after a network wait.
   */
  async downloadReceipt(id: string, number: string): Promise<void> {
    const res = await authorizedAPI.get(`/invoices/${id}/receipt.pdf`, {
      responseType: 'blob',
    })
    const blob = new Blob([res.data as BlobPart], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `receipt-${number}.pdf`
    link.click()
    // Some browsers read the blob after the click returns.
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
  },
}
