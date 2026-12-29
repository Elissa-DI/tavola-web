import { z } from 'zod'

const name = (max: number) =>
  z.string().trim().min(1, 'Enter a name').max(max, `Use up to ${max} characters`)

/** Flags every row whose name repeats an earlier one. */
const uniqueNames = (rows: { name: string }[], ctx: z.RefinementCtx) => {
  const seen = new Set<string>()
  rows.forEach((row, i) => {
    const key = row.name.trim().toLowerCase()
    if (key && seen.has(key)) {
      ctx.addIssue({ code: 'custom', path: [i, 'name'], message: 'This name is used twice' })
    }
    seen.add(key)
  })
}

const dish = z.object({
  key: z.string(),
  name: name(160),
  price: z
    .string()
    .trim()
    .regex(/^\d{1,9}([.,]\d{1,2})?$/, 'Enter a price, e.g. 4.50'),
})

export const starterSchema = z
  .array(
    z.object({ key: z.string(), name: name(120), items: z.array(dish).superRefine(uniqueNames) }),
  )
  .superRefine(uniqueNames)

export type StarterDraft = z.infer<typeof starterSchema>
