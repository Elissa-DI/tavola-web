import { z } from 'zod'

/** Table/room create/edit form. */
export const tableSchema = z.object({
  label: z.string().min(1, 'Label is required').max(120),
  kind: z.enum(['table', 'room']),
  zone: z.string().max(120),
  seats: z.number().int().min(0, 'Seats cannot be negative'),
})

export type TableFormValues = z.infer<typeof tableSchema>

export const tableDefaults: TableFormValues = {
  label: '',
  kind: 'table',
  zone: '',
  seats: 2,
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
