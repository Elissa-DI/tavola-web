import { z } from 'zod'

/** Table/room create/edit form. */
export const tableSchema = z.object({
  label: z.string().trim().min(1, 'Enter a label').max(120, 'Use up to 120 characters'),
  kind: z.enum(['table', 'room']),
  zone: z.string().max(120),
  seats: z
    .number({ message: 'Enter the number of seats' })
    .int('Use a whole number')
    .min(0, 'Use 0 or more')
    .max(1000, 'Use up to 1,000'),
  active: z.boolean(),
})

export type TableFormValues = z.infer<typeof tableSchema>

export const tableDefaults: TableFormValues = {
  label: '',
  kind: 'table',
  zone: '',
  seats: 2,
  active: true,
}

/** Set-state form. `held_until` is only meaningful for booked holds. */
export const tableStateSchema = z.object({
  state: z.enum([
    'available',
    'booked',
    'seated',
    'ordering',
    'bill_requested',
    'out_of_service',
  ]),
  held_until: z.string(),
})

export type TableStateFormValues = z.infer<typeof tableStateSchema>
