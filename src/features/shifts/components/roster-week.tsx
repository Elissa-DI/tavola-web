import { useMemo, useState } from 'react'
import { AlertTriangle, ArrowLeftRight, CalendarOff, Plus, Search, Users } from 'lucide-react'

import { cn } from '@/lib/utils'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { AssignPreset } from '@/features/shifts/components/assign-dialog'
import type { DayOff, RosterView, ShiftOccurrence, ShiftPerson } from '@/features/shifts/interfaces'
import {
  addDays,
  COLOR_CLASS,
  dayLabel,
  personName,
  venueTime,
} from '@/features/shifts/lib/time'

export type RosterEntry =
  | { kind: 'work'; shift: ShiftOccurrence }
  | { kind: 'off'; off: DayOff }

interface RosterWeekProps {
  roster: RosterView
  canManage: boolean
  onAdd: (preset: AssignPreset) => void
  onOpen: (entry: RosterEntry) => void
}

/** People by day on wide screens; one day at a time on phones. */
export function RosterWeek({ roster, canManage, onAdd, onOpen }: RosterWeekProps) {
  const [search, setSearch] = useState('')
  const term = useDebouncedValue(search).trim().toLowerCase()
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(roster.week_start, i)),
    [roster.week_start],
  )
  const entries = useMemo(() => {
    const map = new Map<string, RosterEntry[]>()
    const push = (user: string, date: string, e: RosterEntry) => {
      const key = `${user}|${date}`
      map.set(key, [...(map.get(key) ?? []), e])
    }
    for (const shift of roster.occurrences) push(shift.user_id, shift.date, { kind: 'work', shift })
    for (const off of roster.days_off) push(off.user_id, off.date, { kind: 'off', off })
    return map
  }, [roster.occurrences, roster.days_off])

  const people = roster.people.filter((p) => {
    const planned = days.some((d) => entries.has(`${p.id}|${d}`))
    if (p.status === 'disabled' && !planned) return false
    return (
      !term || `${personName(p)} ${p.email} ${p.roles.join(' ')}`.toLowerCase().includes(term)
    )
  })
  const cell = (user: string, date: string) => entries.get(`${user}|${date}`) ?? []
  const templates = new Map(roster.templates.map((t) => [t.id, t]))
  const gapsOn = (date: string) =>
    roster.gaps
      .filter((g) => g.date === date)
      .map((g) => `${templates.get(g.template_id)?.name ?? 'Shift'}: ${g.assigned} of ${g.needed}`)

  const [picked, setPicked] = useState<string | null>(null)
  const phoneDay =
    picked && days.includes(picked) ? picked : days.includes(roster.today) ? roster.today : days[0]
  const canAdd = (p: ShiftPerson, date: string) =>
    canManage && date >= roster.today && p.status !== 'disabled' && roster.templates.length > 0

  const chip = (entry: RosterEntry) => (
    <EntryChip
      key={entry.kind === 'work' ? entry.shift.assignment_id : entry.off.id}
      entry={entry}
      roster={roster}
      disabled={!canManage}
      onOpen={() => onOpen(entry)}
    />
  )
  const addButton = (p: ShiftPerson, date: string, className?: string) =>
    canAdd(p, date) && (
      <Button
        variant="ghost"
        size="sm"
        aria-label={`Add a shift for ${personName(p)} on ${dayLabel(date)}`}
        className={cn('text-muted-foreground', className)}
        onClick={() => onAdd({ userId: p.id, date })}
      >
        <Plus className="h-4 w-4" />
      </Button>
    )

  return (
    <div className="space-y-3">
      {roster.people.length > 6 && (
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search the roster"
            placeholder="Search by name or role…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}

      {people.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border bg-card py-12 text-center">
          <div className="rounded-full bg-primary/10 p-4 text-primary">
            <Users className="h-7 w-7" />
          </div>
          <p className="font-medium">{term ? 'Nobody matches your search' : 'No staff yet'}</p>
        </div>
      ) : (
        <>
          {/* Wide screens */}
          <div className="hidden overflow-x-auto rounded-xl border bg-card lg:block">
            <table className="w-full min-w-[960px] table-fixed border-collapse text-sm">
              <thead>
                <tr className="border-b">
                  <th scope="col" className="sticky left-0 z-10 w-48 bg-card px-4 py-3 text-left font-medium">
                    Staff
                  </th>
                  {days.map((d) => {
                    const gaps = gapsOn(d)
                    return (
                      <th
                        key={d}
                        scope="col"
                        className={cn(
                          'border-l px-2 py-3 text-left font-medium',
                          d === roster.today && 'bg-primary/5 text-primary',
                        )}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span>{dayLabel(d, { month: undefined })}</span>
                          {gaps.length > 0 && <GapMark gaps={gaps} />}
                        </div>
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody>
                {people.map((p) => (
                  <tr key={p.id} className="border-b last:border-0">
                    <th scope="row" className="sticky left-0 z-10 bg-card px-4 py-3 text-left font-normal">
                      <p className="truncate font-medium">{personName(p)}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {p.status === 'disabled' ? 'Suspended' : p.roles.join(', ') || 'No role'}
                      </p>
                    </th>
                    {days.map((d) => (
                      <td
                        key={d}
                        className={cn(
                          'group border-l p-1.5 align-top',
                          d === roster.today && 'bg-primary/5',
                        )}
                      >
                        <div className="space-y-1">
                          {cell(p.id, d).map(chip)}
                          {addButton(
                            p,
                            d,
                            'h-7 w-full px-0 opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100',
                          )}
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Phones and tablets */}
          <div className="space-y-3 lg:hidden">
            <div className="grid grid-cols-7 gap-1.5" role="group" aria-label="Day">
              {days.map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={d === phoneDay}
                  aria-label={dayLabel(d, { weekday: 'long', month: 'long' })}
                  onClick={() => setPicked(d)}
                  className={cn(
                    'relative flex flex-col items-center rounded-lg border py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    d === phoneDay ? 'border-primary bg-primary text-primary-foreground' : 'bg-card',
                  )}
                >
                  {dayLabel(d, { day: undefined, month: undefined })}
                  <span className="text-base tabular-nums">{Number(d.slice(8))}</span>
                  {gapsOn(d).length > 0 && (
                    <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-amber-500" />
                  )}
                </button>
              ))}
            </div>
            {gapsOn(phoneDay).map((g) => (
              <p
                key={g}
                className="flex items-center gap-2 rounded-lg bg-amber-500/10 px-3 py-2 text-sm text-amber-800 dark:text-amber-300"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" /> Not enough people on {g}
              </p>
            ))}
            <ul className="divide-y rounded-xl border bg-card">
              {people.map((p) => (
                <li key={p.id} className="flex items-start gap-3 p-3">
                  <div className="min-w-0 flex-1 pt-1">
                    <p className="truncate text-sm font-medium">{personName(p)}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {p.roles.join(', ') || 'No role'}
                    </p>
                  </div>
                  <div className="w-40 space-y-1">
                    {cell(p.id, phoneDay).map(chip)}
                    {addButton(p, phoneDay, 'h-9 w-full border border-dashed')}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  )
}

function GapMark({ gaps }: { gaps: string[] }) {
  const text = `Not enough people. ${gaps.join(', ')}`
  return (
    <span
      role="img"
      aria-label={text}
      title={text}
      className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-xs text-amber-700 dark:text-amber-400"
    >
      <AlertTriangle className="h-3 w-3" />
      {gaps.length}
    </span>
  )
}

function EntryChip({
  entry,
  roster,
  disabled,
  onOpen,
}: {
  entry: RosterEntry
  roster: RosterView
  disabled: boolean
  onOpen: () => void
}) {
  const base =
    'block w-full rounded-lg border px-2 py-1.5 text-left text-xs transition-shadow enabled:hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
  if (entry.kind === 'off') {
    const name = roster.templates.find((t) => t.id === entry.off.template_id)?.name
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onOpen}
        title={entry.off.note || undefined}
        className={cn(base, 'border-dashed text-muted-foreground')}
      >
        <span className="flex items-center gap-1 font-medium">
          <CalendarOff className="h-3 w-3 shrink-0" /> Day off
        </span>
        {name && <span className="block truncate">{name}</span>}
      </button>
    )
  }
  const { shift } = entry
  const now = new Date(roster.now).getTime()
  const running = new Date(shift.start_at).getTime() <= now && now < new Date(shift.end_at).getTime()
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onOpen}
      className={cn(
        base,
        COLOR_CLASS[shift.color].chip,
        new Date(shift.end_at).getTime() <= now && 'opacity-60',
      )}
    >
      <span className="flex items-center gap-1 font-medium">
        {running && (
          <span
            role="img"
            aria-label="On now"
            className={cn('h-2 w-2 shrink-0 rounded-full', COLOR_CLASS[shift.color].dot)}
          />
        )}
        <span className="truncate">{shift.shift_name}</span>
        {shift.original_user_id && (
          <ArrowLeftRight className="ml-auto h-3 w-3 shrink-0" aria-label="Covering for someone" />
        )}
      </span>
      <span className="block tabular-nums">
        {venueTime(shift.start_at, roster.timezone)} to {venueTime(shift.end_at, roster.timezone)}
      </span>
    </button>
  )
}
