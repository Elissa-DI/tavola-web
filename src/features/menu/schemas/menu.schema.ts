import { z } from 'zod'

/** Category create/edit form. */
export const categorySchema = z.object({
  name: z.string().trim().min(1, 'Enter a name').max(120),
  description: z.string().max(1000, 'Use up to 1,000 characters'),
  sort_order: z.number({ message: 'Enter a number, e.g. 1' }).int('Use a whole number').min(0),
  active: z.boolean(),
})

export type CategoryFormValues = z.infer<typeof categorySchema>

/** Major units (12.50); the form converts to integer cents when saving. */
const price = z
  .number({ message: 'Enter a price, e.g. 4.50' })
  .min(0, 'The price cannot be negative')
  .max(100_000_000, 'This price is too high')

const optionName = z.string().trim().min(1, 'Enter a name').max(120, 'Use up to 120 characters')

const wholeNumber = z
  .number({ message: 'Enter a number' })
  .int('Use a whole number')
  .min(0, 'Use 0 or more')

const variantSchema = z.object({ name: optionName, price })

const modifierGroupSchema = z
  .object({
    name: optionName,
    required: z.boolean(),
    min_select: wholeNumber,
    /** 0 means no limit, like the server. */
    max_select: wholeNumber,
    modifiers: z
      .array(z.object({ name: optionName, price }))
      .min(1, 'Add at least one option')
      .max(50, 'Up to 50 options per group'),
  })
  .superRefine((group, ctx) => {
    if (group.max_select > 0 && group.min_select > group.max_select) {
      ctx.addIssue({
        code: 'custom',
        path: ['max_select'],
        message: 'Must be at least the minimum',
      })
    }
    if (group.min_select > group.modifiers.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['min_select'],
        message: 'More than the options listed',
      })
    }
    if (group.required && group.min_select === 0) {
      ctx.addIssue({ code: 'custom', path: ['min_select'], message: 'Required means at least 1' })
    }
  })

const tags = z.array(z.string().max(60, 'Use up to 60 characters')).max(30, 'Up to 30 tags')

/** Dish create/edit form. */
export const itemSchema = z.object({
  name: z.string().trim().min(1, 'Enter a name').max(160, 'Use up to 160 characters'),
  description: z.string().max(2000, 'Use up to 2,000 characters'),
  category_id: z.string().uuid('Choose a category'),
  station_id: z.string(),
  price,
  currency: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{3}$/, 'Use a 3-letter code'),
  available: z.boolean(),
  dietary_tags: tags,
  allergens: tags,
  prep_minutes: wholeNumber.max(1440, 'Use up to 1,440 minutes'),
  sort_order: wholeNumber,
  image_url: z.string(),
  variants: z.array(variantSchema).max(20, 'Up to 20 variants'),
  modifier_groups: z.array(modifierGroupSchema).max(20, 'Up to 20 groups'),
})

export type ItemFormValues = z.infer<typeof itemSchema>
