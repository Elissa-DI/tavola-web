import { z } from 'zod'

export const inviteStaffSchema = z.object({
  email: z.string().trim().email('Enter a valid email').max(200),
  first_name: z.string().trim().max(80).optional().or(z.literal('')),
  last_name: z.string().trim().max(80).optional().or(z.literal('')),
  role_ids: z.array(z.string().uuid()).default([]),
})
export type InviteStaffValues = z.infer<typeof inviteStaffSchema>

export const createRoleSchema = z.object({
  name: z.string().trim().min(2, 'Name is too short').max(60),
  description: z.string().trim().max(200).optional().or(z.literal('')),
  permissions: z.array(z.string()).min(1, 'Select at least one permission'),
})
export type CreateRoleValues = z.infer<typeof createRoleSchema>
