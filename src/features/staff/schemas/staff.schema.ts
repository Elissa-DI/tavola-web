import { z } from 'zod'

const personName = z.string().trim().max(80, 'At most 80 characters')

export const editStaffSchema = z.object({
  first_name: personName,
  last_name: personName,
  role_ids: z.array(z.string().uuid()),
})
export type EditStaffValues = z.infer<typeof editStaffSchema>

export const inviteStaffSchema = editStaffSchema.extend({
  email: z
    .string()
    .trim()
    .min(1, 'Enter their email')
    .email('Enter a valid email')
    .max(200, 'At most 200 characters'),
})
export type InviteStaffValues = z.infer<typeof inviteStaffSchema>

export const createRoleSchema = z.object({
  name: z.string().trim().min(2, 'Name is too short').max(60),
  description: z.string().trim().max(200).optional().or(z.literal('')),
  permissions: z.array(z.string()).min(1, 'Select at least one permission'),
})
export type CreateRoleValues = z.infer<typeof createRoleSchema>
