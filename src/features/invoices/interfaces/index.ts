/**
 * Invoice contracts — mirrored from the Go backend (tavola-backend
 * internal/domain/invoice.go). Money is integer minor units (*_cents).
 */

export type InvoiceStatus = 'draft' | 'open' | 'paid' | 'void' | 'refunded'

export type PaymentMethod =
  | 'cash'
  | 'card'
  | 'mobile_money'
  | 'bank_transfer'
  | 'other'

export type PaymentStatus = 'pending' | 'succeeded' | 'failed' | 'refunded'

export interface InvoiceItem {
  id: string
  invoice_id: string
  venue_id: string
  description: string
  quantity: number
  unit_price_cents: number
  line_total_cents: number
  created_at: string
}

export interface Payment {
  id: string
  venue_id: string
  invoice_id: string
  provider: string
  method: PaymentMethod
  amount_cents: number
  currency: string
  status: PaymentStatus
  provider_ref?: string
  /** `reference` is what staff typed when they took the payment. */
  metadata?: { reference?: string }
  idempotency_key: string
  error?: string
  captured_at?: string
  created_at: string
  updated_at: string
}

export interface Invoice {
  id: string
  venue_id: string
  order_id?: string
  number: string
  status: InvoiceStatus
  currency: string
  subtotal_cents: number
  tax_cents: number
  tip_cents: number
  discount_cents: number
  total_cents: number
  amount_paid_cents: number
  guest_name?: string
  guest_email?: string
  guest_phone?: string
  notes?: string
  issued_by?: string
  issued_at: string
  paid_at?: string
  voided_at?: string
  created_at: string
  updated_at: string
  items?: InvoiceItem[]
  payments?: Payment[]
  /** On lists only: how the bill was paid, without the payments themselves. */
  payment_methods?: PaymentMethod[]
}

// ─── Request payloads (snake_case to match the API) ─────────────────────────
export interface CreateInvoiceRequest {
  order_id: string
  tax_cents?: number
  tip_cents?: number
  discount_cents?: number
  guest_name?: string
  guest_email?: string
  guest_phone?: string
  notes?: string
}

export interface SetChargesRequest {
  tax_cents?: number
  tip_cents?: number
  discount_cents?: number
}

export interface PayRequest {
  provider?: string
  method: PaymentMethod
  amount_cents?: number
  idempotency_key: string
  reference?: string
}

export interface RefundRequest {
  amount_cents?: number
  reason?: string
}
