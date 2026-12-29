import { z } from 'zod'

/** Money inputs are entered in major units and converted to cents on submit. */
const amountField = z
  .string()
  .trim()
  .refine((v) => v === '' || (!Number.isNaN(Number(v)) && Number(v) >= 0), {
    message: 'Enter a valid non-negative amount',
  })

export const createInvoiceSchema = z.object({
  order_id: z.string().trim().uuid('Choose an order'),
  tax: amountField,
  tip: amountField,
  discount: amountField,
  guest_name: z.string().trim().max(160).optional().or(z.literal('')),
  guest_email: z
    .string()
    .trim()
    .email('Enter a valid email')
    .max(200)
    .optional()
    .or(z.literal('')),
  guest_phone: z.string().trim().max(40).optional().or(z.literal('')),
  notes: z.string().trim().max(1000).optional().or(z.literal('')),
})
export type CreateInvoiceValues = z.infer<typeof createInvoiceSchema>

export const chargesSchema = z.object({
  tax: amountField,
  tip: amountField,
  discount: amountField,
})
export type ChargesValues = z.infer<typeof chargesSchema>

export const paySchema = z.object({
  method: z.enum(['cash', 'card', 'mobile_money', 'bank_transfer', 'other']),
  amount: amountField,
  reference: z.string().trim().max(200).optional().or(z.literal('')),
})
export type PayValues = z.infer<typeof paySchema>

export const refundSchema = z.object({
  amount: amountField,
  reason: z.string().trim().max(500).optional().or(z.literal('')),
})
export type RefundValues = z.infer<typeof refundSchema>

export const applyPromotionSchema = z.object({
  code: z.string().trim().min(1, 'Enter a promotion code').max(60),
})
export type ApplyPromotionValues = z.infer<typeof applyPromotionSchema>

export const sendReceiptSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Enter a valid email')
    .max(200, 'Use at most 200 characters'),
})
export type SendReceiptValues = z.infer<typeof sendReceiptSchema>
