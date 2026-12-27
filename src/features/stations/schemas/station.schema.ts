import { z } from 'zod'

export const stationSchema = z.object({
  name: z.string().min(1, 'Name is required').max(120),
  kind: z.enum(['kitchen', 'bar', 'other']),
  sort_order: z.number().int().min(0),
  active: z.boolean(),
})

export type StationFormValues = z.infer<typeof stationSchema>

export const stationDefaults: StationFormValues = {
  name: '',
  kind: 'kitchen',
  sort_order: 0,
  active: true,
}
