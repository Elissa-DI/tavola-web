import { ArrowLeftRight, CalendarClock, Moon } from 'lucide-react'

import { cn } from '@/lib/utils'
import type { PersonShifts, ShiftOccurrence } from '@/features/shifts/interfaces'
import {
  COLOR_CLASS,
  dayLabel,
  duration,
  minutesBetween,
  mondayOf,
  venueTime,
  weekLabel,
} from '@/features/shifts/lib/time'

/** The next four weeks of one person's shifts, grouped by week. */
export function UpcomingShifts({ shifts }: { shifts: PersonShifts }) {
  const weeks = new Map<string, ShiftOccurrence[]>()
  for (const o of shifts.upcoming) {
    const week = mondayOf(o.date)
    weeks.set(week, [...(weeks.get(week) ?? []), o])
  }
  if (weeks.size === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border bg-card py-12 text-center">
        <div className="rounded-full bg-primary/10 p-4 text-primary">
          <CalendarClock className="h-7 w-7" />
        </div>
        <p className="font-medium">No shifts in the next four weeks</p>
      </div>
    )
  }
  return (
    <div className="space-y-5">
      {[...weeks].map(([week, list]) => (
        <section key={week} className="space-y-2">
          <h3 className="flex items-baseline justify-between gap-2 text-sm font-medium">
            {weekLabel(week)}
            <span className="text-xs font-normal text-muted-foreground">
              {duration(
                list.reduce((sum, o) => sum + minutesBetween(o.start_at, o.end_at) - o.break_minutes, 0),
              )}{' '}
              of work
            </span>
          </h3>
          <ul className="divide-y rounded-xl border bg-card">
            {list.map((o) => (
              <ShiftRow
                key={`${o.assignment_id}|${o.date}`}
                shift={o}
                timezone={shifts.timezone}
                now={shifts.now}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function ShiftRow({ shift: o, timezone, now }: { shift: ShiftOccurrence; timezone: string; now: string }) {
  const running = new Date(o.start_at) <= new Date(now)
  const start = venueTime(o.start_at, timezone)
  const end = venueTime(o.end_at, timezone)
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <span className={cn('h-9 w-1 shrink-0 rounded-full', COLOR_CLASS[o.color].dot)} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">
          {dayLabel(o.date, { weekday: 'long' })}
          {running && <span className="ml-2 text-xs text-primary">On now</span>}
        </p>
        <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
          {o.shift_name}
          {o.original_user_id && (
            <>
              <ArrowLeftRight className="h-3 w-3" /> covering
            </>
          )}
        </p>
      </div>
      <div className="text-right text-sm tabular-nums">
        <p>
          {start} to {end}
        </p>
        {end < start && (
          <p className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
            <Moon className="h-3 w-3" /> next day
          </p>
        )}
      </div>
    </li>
  )
}
