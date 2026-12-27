import { z } from 'zod'

const amountField = z
  .string()
  .trim()
  .refine((v) => v === '' || (!Number.isNaN(Number(v)) && Number(v) >= 0), {
    message: 'Enter a valid non-negative amount',
  })

const intField = z
  .string()
  .trim()
  .refine((v) => v === '' || (Number.isInteger(Number(v)) && Number(v) >= 0), {
    message: 'Enter a whole number',
  })

const tierRowSchema = z.object({
  name: z.string().trim().min(1, 'Required').max(60),
  min: z
    .string()
    .trim()
    .refine((v) => v !== '' && !Number.isNaN(Number(v)) && Number(v) >= 0, {
      message: 'Enter a value',
    }),
  discount_percent: z
    .string()
    .trim()
    .refine((v) => v !== '' && Number(v) >= 0 && Number(v) <= 100, {
      message: 'Enter 0–100',
    }),
})
export type TierRowValues = z.infer<typeof tierRowSchema>

export const programSchema = z
  .object({
    type: z.enum([
      'points',
      'stamp',
      'tier',
      'birthday',
      'welcome',
      'referral',
      'happy_hour',
      'occasion',
    ]),
    name: z.string().trim().min(2, 'Name is too short').max(160),
    description: z.string().trim().max(1000).optional().or(z.literal('')),
    active: z.boolean().default(true),
    // Points config.
    earn_basis: z.enum(['spend', 'visit']).default('spend'),
    points_per_unit: intField,
    unit: amountField,
    redeem_points: intField,
    redeem_value: amountField,
    // Stamp config.
    stamp_threshold: intField,
    stamp_reward_description: z.string().trim().max(200).optional().or(z.literal('')),
    stamp_reward_value: amountField,
    // Tier config.
    tier_basis: z.enum(['spend', 'visits']).default('spend'),
    tier_period_days: intField,
    tiers: z.array(tierRowSchema).default([]),
    // Birthday config.
    birthday_reward_description: z.string().trim().max(200).optional().or(z.literal('')),
    birthday_reward_value: amountField,
  })
  .superRefine((v, ctx) => {
    if (v.type === 'points') {
      if (!v.points_per_unit || Number(v.points_per_unit) <= 0) {
        ctx.addIssue({ code: 'custom', path: ['points_per_unit'], message: 'Enter points to earn' })
      }
    }
    if (v.type === 'stamp') {
      if (!v.stamp_threshold || Number(v.stamp_threshold) <= 0) {
        ctx.addIssue({ code: 'custom', path: ['stamp_threshold'], message: 'Enter a threshold' })
      }
      if (!v.stamp_reward_description) {
        ctx.addIssue({
          code: 'custom',
          path: ['stamp_reward_description'],
          message: 'Describe the reward',
        })
      }
    }
    if (v.type === 'tier' && v.tiers.length === 0) {
      ctx.addIssue({ code: 'custom', path: ['tiers'], message: 'Add at least one tier' })
    }
    if (v.type === 'birthday' && !v.birthday_reward_description) {
      ctx.addIssue({
        code: 'custom',
        path: ['birthday_reward_description'],
        message: 'Describe the reward',
      })
    }
  })
export type ProgramValues = z.infer<typeof programSchema>

export const promotionSchema = z
  .object({
    name: z.string().trim().min(2, 'Name is too short').max(160),
    code: z.string().trim().max(60).optional().or(z.literal('')),
    kind: z.enum(['percent', 'amount']),
    percent: z
      .string()
      .trim()
      .refine((v) => v === '' || (Number(v) >= 0 && Number(v) <= 100), {
        message: 'Enter 0–100',
      }),
    amount: amountField,
    min_spend: amountField,
    max_discount: amountField,
    active: z.boolean().default(true),
    auto_apply: z.boolean().default(false),
    usage_limit: intField,
    per_guest_limit: intField,
  })
  .refine((v) => v.kind !== 'percent' || v.percent !== '', {
    message: 'Enter a percentage',
    path: ['percent'],
  })
  .refine((v) => v.kind !== 'amount' || v.amount !== '', {
    message: 'Enter an amount',
    path: ['amount'],
  })
export type PromotionValues = z.infer<typeof promotionSchema>

export const guestSchema = z.object({
  name: z.string().trim().max(160).optional().or(z.literal('')),
  email: z.string().trim().email('Enter a valid email').max(200).optional().or(z.literal('')),
  phone: z.string().trim().max(40).optional().or(z.literal('')),
  birthday: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD')
    .optional()
    .or(z.literal('')),
  email_opt_in: z.boolean().default(false),
  sms_opt_in: z.boolean().default(false),
})
export type GuestValues = z.infer<typeof guestSchema>

export const settingsSchema = z.object({
  regular_visits: intField,
  vip_spend: amountField,
  at_risk_days: intField,
  churn_days: intField,
  winback_days: intField,
  birthday_window: intField,
  welcome_enabled: z.boolean().default(true),
})
export type SettingsValues = z.infer<typeof settingsSchema>
