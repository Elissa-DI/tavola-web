import { CalendarClock, CalendarDays, History, Hourglass, Play } from 'lucide-react'

import { getApiErrorMessage } from '@/lib/api-error'
import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { AttendanceTable } from '@/features/shifts/components/attendance-table'
import { UpcomingShifts } from '@/features/shifts/components/person-shifts'
import { useMyShifts } from '@/features/shifts/hooks/use-shifts'
import {
  addDays,
  dayLabel,
  duration,
  minutesBetween,
  mondayOf,
  venueTime,
} from '@/features/shifts/lib/time'

export function MyShiftsScreen() {
  const query = useMyShifts()
  const shifts = query.data
  const header = <PageHeader title="My shifts" description="When you work, and when you worked." />

  if (query.isError && !shifts) {
    return (
      <div className="space-y-6">
        {header}
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-sm text-destructive">
              {getApiErrorMessage(query.error, 'Could not load your shifts.')}
            </p>
            <Button variant="outline" onClick={() => query.refetch()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (shifts && !shifts.enabled) {
    return (
      <div className="space-y-6">
        {header}
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-20 text-center">
            <div className="rounded-full bg-primary/10 p-5 text-primary">
              <CalendarClock className="h-8 w-8" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">Your venue doesn’t plan shifts here</h2>
              <p className="max-w-md text-sm text-muted-foreground">
                If you serve tables, use your on shift switch to start and stop receiving orders.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const tz = shifts?.timezone ?? 'UTC'
  const nextWeek = shifts ? addDays(mondayOf(shifts.today), 7) : ''
  const thisWeek = (shifts?.upcoming ?? []).filter((o) => o.date < nextWeek)
  const stats = [
    {
      label: 'Right now',
      value: shifts?.on_now ? 'On shift' : 'Off',
      hint: shifts?.on_now
        ? `${shifts.on_now.shift_name} until ${venueTime(shifts.on_now.end_at, tz)}`
        : 'No shift running',
      icon: Play,
      accent: 'emerald' as const,
    },
    {
      label: 'Next shift',
      value: shifts?.next ? venueTime(shifts.next.start_at, tz) : 'None',
      hint: shifts?.next
        ? `${dayLabel(shifts.next.date)}, ${shifts.next.shift_name}`
        : 'Nothing planned',
      icon: CalendarClock,
      accent: 'primary' as const,
    },
    {
      label: 'Left this week',
      value: thisWeek.length,
      hint: duration(
        thisWeek.reduce((n, o) => n + minutesBetween(o.start_at, o.end_at) - o.break_minutes, 0),
      ),
      icon: CalendarDays,
      accent: 'sky' as const,
    },
    {
      label: 'Last 30 days',
      value: duration(
        (shifts?.worked ?? []).reduce(
          (n, a) => n + minutesBetween(a.clocked_in_at, a.clocked_out_at ?? shifts!.now),
          0,
        ),
      ),
      hint: 'On shift, breaks included',
      icon: Hourglass,
      accent: 'amber' as const,
    },
  ]

  return (
    <div className="space-y-6">
      {header}
      <StatGrid stats={stats} loading={query.isLoading} />
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 font-semibold">
          <CalendarDays className="h-4 w-4 text-primary" /> Coming up
        </h2>
        {shifts ? <UpcomingShifts shifts={shifts} /> : <Skeleton className="h-64 rounded-xl" />}
      </section>
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 font-semibold">
          <History className="h-4 w-4 text-primary" /> Last 30 days
        </h2>
        <AttendanceTable rows={shifts?.worked ?? NONE} timezone={tz} loading={query.isLoading} />
      </section>
    </div>
  )
}

const NONE: never[] = []
