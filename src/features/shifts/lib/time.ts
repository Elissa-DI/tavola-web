import type { ShiftColor, ShiftPerson, ShiftTemplate } from '@/features/shifts/interfaces'

export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

/** The chip and dot of each shift colour, in both themes. */
export const COLOR_CLASS: Record<ShiftColor, { chip: string; dot: string }> = {
  emerald: {
    chip: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300',
    dot: 'bg-emerald-500',
  },
  sky: {
    chip: 'border-sky-500/30 bg-sky-500/10 text-sky-800 dark:text-sky-300',
    dot: 'bg-sky-500',
  },
  amber: {
    chip: 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300',
    dot: 'bg-amber-500',
  },
  rose: {
    chip: 'border-rose-500/30 bg-rose-500/10 text-rose-800 dark:text-rose-300',
    dot: 'bg-rose-500',
  },
  violet: {
    chip: 'border-violet-500/30 bg-violet-500/10 text-violet-800 dark:text-violet-300',
    dot: 'bg-violet-500',
  },
  slate: {
    chip: 'border-slate-500/30 bg-slate-500/10 text-slate-700 dark:text-slate-300',
    dot: 'bg-slate-500',
  },
}

export const toClock = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

export const toMinutes = (clock: string) => {
  const [h, m] = clock.split(':').map(Number)
  return h * 60 + m
}

/** Length in minutes; an end at or before the start is the next morning. */
export const lengthOf = (start: number, end: number) => (end > start ? end - start : end - start + 1440)

export function hoursLabel(t: Pick<ShiftTemplate, 'start_minute' | 'end_minute'>) {
  const overnight = t.end_minute < t.start_minute ? ' next day' : ''
  return `${toClock(t.start_minute)} to ${toClock(t.end_minute)}${overnight}`
}

export function duration(minutes: number) {
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  return [h > 0 && `${h}h`, (m > 0 || h === 0) && `${m}m`].filter(Boolean).join(' ')
}

export const minutesBetween = (from: string, to: string) =>
  Math.max(0, (new Date(to).getTime() - new Date(from).getTime()) / 60_000)

/** Clock time of an instant at the venue, wherever the viewer is. */
export const venueTime = (iso: string, timeZone: string) =>
  new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit' }).format(
    new Date(iso),
  )

// Calendar days are handled in UTC so the viewer's timezone never shifts them.
const parse = (day: string) => new Date(`${day}T00:00:00Z`)

export function addDays(day: string, n: number) {
  const d = parse(day)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

export const weekdayOf = (day: string) => parse(day).getUTCDay() || 7

export const mondayOf = (day: string) => addDays(day, 1 - weekdayOf(day))

export function dayLabel(day: string, options: Intl.DateTimeFormatOptions = {}) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'UTC',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    ...options,
  }).format(parse(day))
}

export function weekLabel(monday: string) {
  return `${dayLabel(monday, { weekday: undefined })} to ${dayLabel(addDays(monday, 6), {
    weekday: undefined,
    year: 'numeric',
  })}`
}

/** "Every day", "Mon, Tue" and so on. */
export function daysLabel(days: number[]) {
  if (days.length === 7) return 'Every day'
  if (days.join() === '1,2,3,4,5') return 'Weekdays'
  if (days.join() === '6,7') return 'Weekends'
  return days.map((d) => WEEKDAYS[d - 1].slice(0, 3)).join(', ')
}

export const personName = (p?: Pick<ShiftPerson, 'first_name' | 'last_name' | 'email'>) =>
  p ? `${p.first_name} ${p.last_name}`.trim() || p.email : 'Former staff member'
