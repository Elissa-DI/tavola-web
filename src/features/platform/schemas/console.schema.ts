/** Zod schemas for the console forms. Limits mirror the backend's validators. */
import { z } from 'zod'

const email = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .email('Enter a valid email address')
  .max(254, 'This email address is too long')

const personName = z
  .string()
  .trim()
  .min(2, 'Use at least 2 characters')
  .max(120, 'Use at most 120 characters')

export const inviteAdminSchema = z.object({ name: personName, email })
export type InviteAdminValues = z.infer<typeof inviteAdminSchema>

export const adminProfileSchema = z.object({ name: personName })
export type AdminProfileValues = z.infer<typeof adminProfileSchema>

export const renameUserSchema = z.object({
  first_name: z
    .string()
    .trim()
    .min(1, 'First name is required')
    .max(80, 'Use at most 80 characters'),
  last_name: z.string().trim().max(80, 'Use at most 80 characters'),
})
export type RenameUserValues = z.infer<typeof renameUserSchema>

export const editVenueSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Use at least 2 characters')
    .max(120, 'Use at most 120 characters'),
  venue_type: z.string().min(1, 'Choose a type'),
})
export type EditVenueValues = z.infer<typeof editVenueSchema>

export const deleteVenueSchema = (name: string) =>
  z.object({
    confirm_name: z
      .string()
      .trim()
      .refine((v) => v === name, 'Type the venue name exactly as shown'),
    password: z.string().min(1, 'Enter your password'),
  })
export type DeleteVenueValues = z.infer<ReturnType<typeof deleteVenueSchema>>

export const venueTypeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Use at least 2 characters')
    .max(40, 'Use at most 40 characters'),
  icon: z.string().min(1, 'Choose an icon'),
  sort_order: z
    .string()
    .trim()
    .regex(/^\d{1,4}$/, 'Enter a whole number from 0 to 9999'),
  active: z.boolean(),
})
export type VenueTypeValues = z.infer<typeof venueTypeSchema>

/** Blank means "use the default". */
const optionalNumber = (min: number, max: number) =>
  z
    .string()
    .trim()
    .refine(
      (v) => v === '' || (/^\d+$/.test(v) && Number(v) >= min && Number(v) <= max),
      `Enter a whole number from ${min} to ${max}, or leave blank`,
    )

export const settingsSchema = z.object({
  brand_name: z.string().trim().max(60, 'Use at most 60 characters'),
  brand_tagline: z.string().trim().max(120, 'Use at most 120 characters'),
  brand_website: z
    .string()
    .trim()
    .max(200, 'Use at most 200 characters')
    .refine((v) => v === '' || /^https?:\/\/[^\s/]+/i.test(v), 'Start with https:// or http://'),
  support_email: z.union([z.literal(''), email]),
  lockout_threshold: optionalNumber(3, 20),
  lockout_minutes: optionalNumber(1, 1440),
  maintenance_message: z.string().trim().max(300, 'Use at most 300 characters'),
})
export type SettingsValues = z.infer<typeof settingsSchema>
