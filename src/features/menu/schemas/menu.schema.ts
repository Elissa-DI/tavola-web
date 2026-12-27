import { z } from 'zod'

/** Category create/edit form. */
export const categorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(120),
  description: z.string().max(1000),
  sort_order: z.number().int().min(0),
  active: z.boolean(),
})

export type CategoryFormValues = z.infer<typeof categorySchema>

export const categoryDefaults: CategoryFormValues = {
  name: '',
  description: '',
  sort_order: 0,
  active: true,
}

/**
 * Item create/edit form. Price is captured in major units (e.g. 12.50) and
 * converted to integer cents on submit — a cents-safe currency field.
 */
export const itemSchema = z.object({
  name: z.string().min(1, 'Name is required').max(160),
  description: z.string().max(2000),
  category_id: z.string().uuid('Choose a category'),
  station_id: z.string(),
  price: z.number().min(0, 'Price cannot be negative'),
  currency: z.string().trim().length(3, 'Use a 3-letter code'),
  available: z.boolean(),
  dietary_tags: z.string(),
  allergens: z.string(),
  prep_minutes: z.number().int().min(0),
  sort_order: z.number().int().min(0),
  image_url: z.union([z.string().url('Enter a valid URL'), z.literal('')]),
})

export type ItemFormValues = z.infer<typeof itemSchema>

export const itemDefaults: ItemFormValues = {
  name: '',
  description: '',
  category_id: '',
  station_id: '',
  price: 0,
  currency: 'USD',
  available: true,
  dietary_tags: '',
  allergens: '',
  prep_minutes: 0,
  sort_order: 0,
  image_url: '',
}
