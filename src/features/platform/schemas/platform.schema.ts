/** Zod schemas for every console form. Limits mirror the backend's validators. */
import { z } from 'zod'

import {
  BILLING_CYCLES,
  PROVISIONING_STATUSES,
  SUBSCRIPTION_STATES,
  VENUE_TYPES,
} from '@/features/platform/interfaces'

const email = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .email('Enter a valid email address')

const wholeNumber = /^\d{1,9}$/

/** A price typed in currency units, converted to cents on submit. */
const price = z
  .string()
  .trim()
  .regex(/^\d{1,9}(\.\d{1,2})?$/, 'Enter an amount such as 49 or 49.50')

export const platformLoginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
})
export type PlatformLoginValues = z.infer<typeof platformLoginSchema>

export const venueSchema = z.object({
  venue_name: z
    .string()
    .trim()
    .min(2, 'Use at least 2 characters')
    .max(120, 'Use at most 120 characters'),
  venue_type: z.enum(VENUE_TYPES),
  owner_email: email,
  first_name: z.string().trim().max(80, 'Use at most 80 characters'),
  last_name: z.string().trim().max(80, 'Use at most 80 characters'),
})
export type VenueFormValues = z.infer<typeof venueSchema>

export const venueDefaults: VenueFormValues = {
  venue_name: '',
  venue_type: 'restaurant',
  owner_email: '',
  first_name: '',
  last_name: '',
}

const packageBasics = {
  name: z
    .string()
    .trim()
    .min(2, 'Use at least 2 characters')
    .max(80, 'Use at most 80 characters'),
  description: z.string().trim().max(400, 'Use at most 400 characters'),
  monthly_price: price,
  annual_price: price,
  active: z.boolean(),
}

export const newPackageSchema = z.object({
  ...packageBasics,
  key: z
    .string()
    .trim()
    .min(1, 'Key is required')
    .max(40, 'Use at most 40 characters')
    .regex(/^[a-z0-9][a-z0-9_-]*$/, 'Use lowercase letters, numbers, - and _'),
  /** Package to copy features and quotas from, or NO_TEMPLATE. */
  template_id: z.string(),
})
export type NewPackageValues = z.infer<typeof newPackageSchema>

export const NO_TEMPLATE = 'none'

export const newPackageDefaults: NewPackageValues = {
  name: '',
  key: '',
  description: '',
  monthly_price: '',
  annual_price: '',
  active: false,
  template_id: NO_TEMPLATE,
}

export const packageSchema = z.object({
  ...packageBasics,
  tier_rank: z.string().trim().regex(wholeNumber, 'Enter a whole number, 0 or more'),
  is_default: z.boolean(),
  /** Blank means unlimited. */
  quotas: z.array(
    z.object({
      key: z.string(),
      limit: z
        .string()
        .trim()
        .refine((v) => v === '' || wholeNumber.test(v), 'Enter a whole number or leave blank'),
    }),
  ),
})
export type PackageFormValues = z.infer<typeof packageSchema>

export const moveFeatureSchema = z.object({
  to_package_id: z.string().min(1, 'Choose a package'),
})
export type MoveFeatureValues = z.infer<typeof moveFeatureSchema>

export const assignPackageSchema = z.object({
  package_key: z.string().min(1, 'Choose a package'),
  billing_cycle: z.enum(BILLING_CYCLES),
})
export type AssignPackageValues = z.infer<typeof assignPackageSchema>

export const subscriptionStateSchema = z
  .object({
    state: z.enum(SUBSCRIPTION_STATES),
    grace_days: z.string().trim(),
  })
  .refine(
    (v) =>
      v.state !== 'past_due' ||
      (/^\d{1,2}$/.test(v.grace_days) && Number(v.grace_days) <= 90),
    { message: 'Enter a whole number from 0 to 90', path: ['grace_days'] },
  )
export type SubscriptionStateValues = z.infer<typeof subscriptionStateSchema>

export const provisioningSchema = z.object({
  status: z.enum(PROVISIONING_STATUSES),
  notes: z.string().trim().max(400, 'Use at most 400 characters'),
})
export type ProvisioningValues = z.infer<typeof provisioningSchema>
