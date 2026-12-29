import type { ColumnDef } from '@tanstack/react-table'
import { CalendarDays, Clock, Pencil, Trash2, Users } from 'lucide-react'

import type { SortOption, TableFilter } from '@/components/data-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { ShiftTemplate } from '@/features/shifts/interfaces'
import {
  COLOR_CLASS,
  daysLabel,
  duration,
  hoursLabel,
  lengthOf,
  toClock,
  WEEKDAYS,
} from '@/features/shifts/lib/time'
import { cn } from '@/lib/utils'

/** The time filter reads instants; a clock time fits on any date. */
const asInstant = (minutes: number) => `2000-01-01T${toClock(minutes)}:00`

export const templateFilters: TableFilter<ShiftTemplate>[] = [
  {
    id: 'days',
    label: 'Runs on',
    type: 'select',
    icon: CalendarDays,
    options: WEEKDAYS.map((name, i) => ({ value: String(i + 1), label: name })),
    value: (t) => t.days.map(String),
  },
  { id: 'start', label: 'Starts between', type: 'time', icon: Clock, value: (t) => asInstant(t.start_minute) },
  { id: 'end', label: 'Ends between', type: 'time', icon: Clock, value: (t) => asInstant(t.end_minute) },
  { id: 'needed', label: 'People needed', type: 'number', icon: Users, value: (t) => t.min_staff },
  {
    id: 'orders',
    label: 'Switches waiters on',
    type: 'select',
    options: [
      { value: 'yes', label: 'Yes' },
      { value: 'no', label: 'No' },
    ],
    value: (t) => (t.takes_orders ? 'yes' : 'no'),
  },
]

export const templateSorts: SortOption<ShiftTemplate>[] = [
  { id: 'name', label: 'Name', value: (t) => t.name },
  { id: 'start', label: 'Start time', value: (t) => t.start_minute },
  { id: 'length', label: 'Length', value: (t) => lengthOf(t.start_minute, t.end_minute) },
  { id: 'needed', label: 'People needed', value: (t) => t.min_staff },
]

export function templateColumns({
  canManage,
  onEdit,
  onDelete,
}: {
  canManage: boolean
  onEdit: (t: ShiftTemplate) => void
  onDelete: (t: ShiftTemplate) => void
}): ColumnDef<ShiftTemplate>[] {
  const columns: ColumnDef<ShiftTemplate>[] = [
    {
      accessorKey: 'name',
      header: 'Shift',
      cell: ({ row: { original: t } }) => (
        <span className="flex items-center gap-2 font-medium">
          <span className={cn('h-3 w-3 shrink-0 rounded-full', COLOR_CLASS[t.color].dot)} />
          {t.name}
        </span>
      ),
    },
    {
      id: 'hours',
      header: 'Hours',
      cell: ({ row: { original: t } }) => (
        <div className="whitespace-nowrap">
          <p className="tabular-nums">{hoursLabel(t)}</p>
          <p className="text-xs text-muted-foreground">
            {duration(lengthOf(t.start_minute, t.end_minute))}
            {t.break_minutes > 0 && `, ${duration(t.break_minutes)} break`}
          </p>
        </div>
      ),
    },
    {
      id: 'days',
      header: 'Days',
      cell: ({ row }) => <span className="text-muted-foreground">{daysLabel(row.original.days)}</span>,
    },
    {
      id: 'needed',
      header: 'People needed',
      cell: ({ row }) => (
        <span className="tabular-nums">{row.original.min_staff || 'Any number'}</span>
      ),
    },
    {
      id: 'orders',
      header: 'Waiters',
      cell: ({ row }) => (
        <Badge variant={row.original.takes_orders ? 'secondary' : 'outline'}>
          {row.original.takes_orders ? 'Switched automatically' : 'By hand'}
        </Badge>
      ),
    },
  ]
  if (canManage) {
    columns.push({
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row: { original: t } }) => (
        <div className="flex justify-end gap-1">
          <Button size="icon" variant="ghost" aria-label={`Edit ${t.name}`} onClick={() => onEdit(t)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="text-destructive hover:text-destructive"
            aria-label={`Delete ${t.name}`}
            onClick={() => onDelete(t)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    })
  }
  return columns
}
