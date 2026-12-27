import { z } from 'zod'

/** Contact form schema. Client-only — the public site has no contact endpoint. */
export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please tell us your name.'),
  email: z.string().trim().email('Enter a valid email address.'),
  venue: z.string().trim().max(120, 'That is a little long.').optional(),
  message: z
    .string()
    .trim()
    .min(10, 'A little more detail helps us help you.')
    .max(2000, 'Please keep it under 2000 characters.'),
})

export type ContactFormValues = z.infer<typeof contactSchema>
