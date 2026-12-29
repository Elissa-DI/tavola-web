import { z } from 'zod'

import { SHIFT_COLORS } from '@/features/shifts/interfaces'
import { lengthOf, toMinutes } from '@/features/shifts/lib/time'

const clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Enter a time')
const days = z.array(z.number().int().min(1).max(7))

/** A number box; empty counts as zero. */
const count = (max: number, message: string) =>
  z.string().trim().regex(/^\d*$/, 'Enter a whole number').refine((v) => Number(v) <= max, message)

export const templateSchema = z
  .object({
    name: z.string().trim().min(2, 'Give the shift a name').max(60),
    start: clock,
    end: clock,
    color: z.enum(SHIFT_COLORS),
    days: days.min(1, 'Choose at least one day'),
    break_minutes: count(720, 'At most 12 hours'),
    min_staff: count(100, 'At most 100 people'),
    takes_orders: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.start === v.end) {
      ctx.addIssue({ code: 'custom', path: ['end'], message: 'The end must differ from the start' })
    } else if (Number(v.break_minutes) >= lengthOf(toMinutes(v.start), toMinutes(v.end))) {
      ctx.addIssue({
        code: 'custom',
        path: ['break_minutes'],
        message: 'The break must be shorter than the shift',
      })
    }
  })
export type TemplateValues = z.infer<typeof templateSchema>

export const assignSchema = z
  .object({
    user_ids: z.array(z.string()).min(1, 'Choose at least one person'),
    template_id: z.string().min(1, 'Choose a shift'),
    mode: z.enum(['dates', 'weekly']),
    dates: z.array(z.string()),
    days,
    start_date: z.string(),
    end_date: z.string(),
  })
  .superRefine((v, ctx) => {
    const issue = (path: string, message: string) =>
      ctx.addIssue({ code: 'custom', path: [path], message })
    if (v.mode === 'dates') {
      if (v.dates.length === 0) issue('dates', 'Choose at least one day')
      return
    }
    if (v.days.length === 0) issue('days', 'Choose at least one day')
    if (!v.start_date) issue('start_date', 'Choose the first day')
    if (v.end_date && v.end_date < v.start_date) {
      issue('end_date', 'Must be on or after the first day')
    }
  })
export type AssignValues = z.infer<typeof assignSchema>
