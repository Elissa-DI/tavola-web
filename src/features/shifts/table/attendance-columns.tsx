import type { ColumnDef } from '@tanstack/react-table'
import { CalendarDays, Clock, Timer, UserRound } from 'lucide-react'

import type { SortOption, TableFilter } from '@/components/data-table'
import { Badge } from '@/components/ui/badge'
import type { ShiftAttendance } from '@/features/shifts/interfaces'
import { dayLabel, duration, minutesBetween, venueTime } from '@/features/shifts/lib/time'

const OUTCOME: Record<string, string> = {
  working: 'On now',
  ended: 'Finished',
  left_early: 'Left early',
  removed: 'Taken off',
}
const outcomeOf = (a: ShiftAttendance) => (a.clocked_out_at ? a.close_reason || 'ended' : 'working')

/** Minutes on shift, breaks included; a running shift counts until now. */
const workedMinutes = (a: ShiftAttendance) =>
  minutesBetween(a.clocked_in_at, a.clocked_out_at ?? new Date().toISOString())

export function attendanceFilters(rows: ShiftAttendance[]): TableFilter<ShiftAttendance>[] {
  const options = (values: (string | undefined)[]) =>
    [...new Set(values)]
      .filter((v): v is string => Boolean(v))
      .sort((a, b) => a.localeCompare(b))
      .map((v) => ({ value: v, label: v }))
  const people = options(rows.map((a) => a.user_name))
  return [
    ...(people.length > 1
      ? [
          {
            id: 'person',
            label: 'Person',
            type: 'select' as const,
            icon: UserRound,
            options: people,
            value: (a: ShiftAttendance) => a.user_name,
          },
        ]
      : []),
    {
      id: 'shift',
      label: 'Shift',
      type: 'select',
      options: options(rows.map((a) => a.shift_name)),
      value: (a) => a.shift_name,
    },
    {
      id: 'outcome',
      label: 'Outcome',
      type: 'select',
      options: Object.entries(OUTCOME).map(([value, label]) => ({ value, label })),
      value: outcomeOf,
    },
    { id: 'date', label: 'Date', type: 'date', icon: CalendarDays, value: (a) => `${a.date}T12:00:00` },
    { id: 'in', label: 'Went on between', type: 'time', icon: Clock, value: (a) => a.clocked_in_at },
    {
      id: 'worked',
      label: 'Minutes on shift',
      type: 'number',
      icon: Timer,
      value: (a) => Math.round(workedMinutes(a)),
    },
  ]
}

export const attendanceSorts: SortOption<ShiftAttendance>[] = [
  { id: 'date', label: 'Date', value: (a) => new Date(a.clocked_in_at).getTime() },
  { id: 'person', label: 'Person', value: (a) => a.user_name },
  { id: 'shift', label: 'Shift', value: (a) => a.shift_name },
  { id: 'worked', label: 'Time on shift', value: workedMinutes },
]

export function attendanceColumns(timezone: string, withPerson: boolean): ColumnDef<ShiftAttendance>[] {
  return [
    {
      id: 'search',
      header: withPerson ? 'Person' : 'Shift',
      accessorFn: (a) => `${a.user_name ?? ''} ${a.shift_name}`,
      cell: ({ row: { original: a } }) =>
        withPerson ? (
          <div>
            <p className="font-medium">{a.user_name || 'Former staff member'}</p>
            <p className="text-xs text-muted-foreground">{a.shift_name}</p>
          </div>
        ) : (
          <span className="font-medium">{a.shift_name}</span>
        ),
    },
    {
      id: 'date',
      header: 'Date',
      cell: ({ row }) => <span className="whitespace-nowrap">{dayLabel(row.original.date)}</span>,
    },
    {
      id: 'planned',
      header: 'Planned',
      cell: ({ row: { original: a } }) => (
        <span className="whitespace-nowrap tabular-nums text-muted-foreground">
          {venueTime(a.scheduled_start, timezone)} to {venueTime(a.scheduled_end, timezone)}
        </span>
      ),
    },
    {
      id: 'actual',
      header: 'On shift',
      cell: ({ row: { original: a } }) => (
        <span className="whitespace-nowrap tabular-nums">
          {venueTime(a.clocked_in_at, timezone)} to{' '}
          {a.clocked_out_at ? venueTime(a.clocked_out_at, timezone) : 'now'}
        </span>
      ),
    },
    {
      id: 'worked',
      header: 'Time',
      cell: ({ row }) => <span className="tabular-nums">{duration(workedMinutes(row.original))}</span>,
    },
    {
      id: 'outcome',
      header: 'Outcome',
      cell: ({ row }) => {
        const outcome = outcomeOf(row.original)
        return (
          <Badge variant={outcome === 'working' ? 'default' : outcome === 'ended' ? 'secondary' : 'outline'}>
            {OUTCOME[outcome]}
          </Badge>
        )
      },
    },
  ]
}
