import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  CopyPlus,
  History,
  Play,
  Plus,
  Settings2,
  Timer,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'

import { hasPermission } from '@/lib/access-control'
import { getApiErrorMessage, statusOf } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import { usePermissions } from '@/store/store.hooks'
import { useConfirm } from '@/components/confirm-dialog'
import { DataTable } from '@/components/data-table'
import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AssignDialog, type AssignPreset } from '@/features/shifts/components/assign-dialog'
import { AttendanceTable } from '@/features/shifts/components/attendance-table'
import { RosterWeek, type RosterEntry } from '@/features/shifts/components/roster-week'
import { ShiftDayDialog } from '@/features/shifts/components/shift-day-dialog'
import { ShiftSettings } from '@/features/shifts/components/shift-settings'
import { ShiftsGate } from '@/features/shifts/components/shifts-gate'
import { TemplateDialog } from '@/features/shifts/components/template-dialog'
import {
  useAttendance,
  useCopyWeek,
  useDeleteTemplate,
  useRoster,
} from '@/features/shifts/hooks/use-shifts'
import type { RosterView, ShiftOccurrence, ShiftTemplate } from '@/features/shifts/interfaces'
import {
  addDays,
  COLOR_CLASS,
  dayLabel,
  mondayOf,
  personName,
  venueTime,
  weekLabel,
} from '@/features/shifts/lib/time'
import {
  templateColumns,
  templateFilters,
  templateSorts,
} from '@/features/shifts/table/template-columns'

const NONE: never[] = []
/** How far back the attendance tab reaches. */
const ATTENDANCE_DAYS = 90

export function ShiftsScreen() {
  const canManage = hasPermission(usePermissions(), 'shifts.manage')
  const confirm = useConfirm()
  const [week, setWeek] = useState<string | undefined>()
  const query = useRoster(week)
  const roster = query.data
  const copyWeek = useCopyWeek()
  const deleteTemplate = useDeleteTemplate()

  const [assigning, setAssigning] = useState<AssignPreset | null>(null)
  const [opened, setOpened] = useState<RosterEntry | null>(null)
  const [templateDialog, setTemplateDialog] = useState<{ open: boolean; row: ShiftTemplate | null }>(
    { open: false, row: null },
  )

  const columns = useMemo(
    () =>
      templateColumns({
        canManage,
        onEdit: (row) => setTemplateDialog({ open: true, row }),
        onDelete: async (t) => {
          const ok = await confirm({
            title: `Delete ${t.name}?`,
            description:
              'Everyone comes off it from now on. Someone working it right now finishes first, and past shifts stay on record.',
            tone: 'destructive',
            confirmLabel: 'Delete',
          })
          if (!ok) return
          deleteTemplate.mutate(t.id, {
            onSuccess: () => toast.success('Shift deleted'),
            onError: (err) => toast.error(getApiErrorMessage(err, 'Could not delete this shift')),
          })
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [canManage, confirm],
  )

  const notInPlan = statusOf(query.error) === 402
  const header = (
    <PageHeader
      title="Shifts"
      description="Plan the week. People go on and off shift by themselves."
      actions={
        canManage && roster?.enabled ? (
          roster.templates.length > 0 ? (
            <Button onClick={() => setAssigning({})}>
              <CalendarPlus className="h-4 w-4" /> Add to roster
            </Button>
          ) : (
            <Button onClick={() => setTemplateDialog({ open: true, row: null })}>
              <Plus className="h-4 w-4" /> New shift
            </Button>
          )
        ) : undefined
      }
    />
  )

  if (notInPlan || (roster && !roster.enabled)) {
    return (
      <div className="space-y-6">
        {header}
        <ShiftsGate notInPlan={notInPlan} />
      </div>
    )
  }
  if (query.isError && !roster) {
    return (
      <div className="space-y-6">
        {header}
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-sm text-destructive">
              {getApiErrorMessage(query.error, 'Could not load the roster.')}
            </p>
            <Button variant="outline" onClick={() => query.refetch()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const next = roster?.next_up[0]
  const stats = [
    {
      label: 'On now',
      value: roster?.on_now.length ?? 0,
      hint: roster?.on_now.length ? 'Working at this moment' : 'Nobody is on a shift',
      icon: Play,
      accent: 'emerald' as const,
    },
    {
      label: 'Next up',
      value: next && roster ? venueTime(next.start_at, roster.timezone) : 'None',
      hint: next ? `${dayLabel(next.date)}, ${next.shift_name}` : 'Nothing in the next week',
      icon: CalendarClock,
      accent: 'primary' as const,
    },
    {
      label: 'Coverage gaps',
      value: roster?.gaps.length ?? 0,
      hint: roster?.gaps.length ? 'Shifts short of people' : 'Every shift is covered',
      icon: AlertTriangle,
      accent: 'amber' as const,
    },
    {
      label: 'On the roster',
      value: roster ? new Set(roster.occurrences.map((o) => o.user_id)).size : 0,
      hint: roster ? `Of ${roster.people.length} staff, this week` : undefined,
      icon: Users,
      accent: 'sky' as const,
    },
  ]

  const copyLastWeek = async (view: RosterView) => {
    const from = addDays(view.week_start, -7)
    const ok = await confirm({
      title: 'Copy the week before?',
      description: `Single-day shifts from ${weekLabel(from)} are added to this week. Weekly shifts already repeat, and nothing here is removed.`,
      confirmLabel: 'Copy',
    })
    if (!ok) return
    copyWeek.mutate(
      { from, to: view.week_start },
      {
        onSuccess: ({ created, skipped }) => {
          const reasons = [...new Set(skipped.map((s) => s.reason))].join(', ')
          const left = skipped.length > 0 ? `${skipped.length} left out: ${reasons}` : undefined
          if (created > 0) {
            toast.success(`${created} ${created === 1 ? 'shift' : 'shifts'} copied`, {
              description: left,
            })
          } else {
            toast.info('Nothing to copy', {
              description: left ?? 'There are no single-day shifts missing from this week.',
            })
          }
        },
        onError: (err) => toast.error(getApiErrorMessage(err, 'Could not copy the week')),
      },
    )
  }

  return (
    <div className="space-y-6">
      {header}
      <StatGrid stats={stats} loading={query.isLoading} />

      <Tabs defaultValue="roster" className="space-y-4">
        <TabsList className="h-auto flex-wrap justify-start">
          <TabsTrigger value="roster">
            <CalendarDays className="mr-1.5 h-4 w-4" /> Roster
          </TabsTrigger>
          <TabsTrigger value="shifts">
            <Timer className="mr-1.5 h-4 w-4" /> Shifts
          </TabsTrigger>
          <TabsTrigger value="worked">
            <History className="mr-1.5 h-4 w-4" /> Who worked
          </TabsTrigger>
          <TabsTrigger value="settings">
            <Settings2 className="mr-1.5 h-4 w-4" /> Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="roster" className="space-y-4">
          {!roster ? (
            <Skeleton className="h-96 rounded-xl" />
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-2">
                <PeopleStrip title="On now" roster={roster} shifts={roster.on_now} empty="Nobody is on a shift right now." />
                <PeopleStrip title="Next up" roster={roster} shifts={roster.next_up} empty="No shifts start in the next seven days." upcoming />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Previous week"
                  onClick={() => setWeek(addDays(roster.week_start, -7))}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Next week"
                  onClick={() => setWeek(addDays(roster.week_start, 7))}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <p className="text-sm font-medium" aria-live="polite">
                  {weekLabel(roster.week_start)}
                </p>
                {roster.week_start !== mondayOf(roster.today) && (
                  <Button variant="ghost" size="sm" onClick={() => setWeek(undefined)}>
                    This week
                  </Button>
                )}
                {canManage && addDays(roster.week_start, 6) >= roster.today && (
                  <Button
                    variant="outline"
                    className="sm:ml-auto"
                    disabled={copyWeek.isPending}
                    onClick={() => copyLastWeek(roster)}
                  >
                    <CopyPlus className="h-4 w-4" />
                    {copyWeek.isPending ? 'Copying…' : 'Copy last week'}
                  </Button>
                )}
              </div>

              {roster.templates.length === 0 && canManage && (
                <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-card p-8 text-center">
                  <div className="rounded-full bg-primary/10 p-4 text-primary">
                    <Timer className="h-7 w-7" />
                  </div>
                  <div>
                    <p className="font-medium">Start with a shift</p>
                    <p className="text-sm text-muted-foreground">
                      Set the hours, for example Morning from 06:00 to 14:00, then put people on it.
                    </p>
                  </div>
                  <Button onClick={() => setTemplateDialog({ open: true, row: null })}>
                    <Plus className="h-4 w-4" /> New shift
                  </Button>
                </div>
              )}
              <div className={cn('transition-opacity motion-reduce:transition-none', query.isPlaceholderData && 'opacity-60')}>
                <RosterWeek roster={roster} canManage={canManage} onAdd={setAssigning} onOpen={setOpened} />
              </div>
            </>
          )}
        </TabsContent>

        <TabsContent value="shifts">
          <DataTable
            columns={columns}
            data={roster?.templates ?? NONE}
            loading={query.isLoading}
            searchColumn="name"
            searchPlaceholder="Search shifts…"
            filters={templateFilters}
            sorts={templateSorts}
            toolbar={
              canManage ? (
                <Button onClick={() => setTemplateDialog({ open: true, row: null })}>
                  <Plus className="h-4 w-4" /> New shift
                </Button>
              ) : undefined
            }
            emptyState={
              <div className="flex flex-col items-center gap-3 py-12 text-center">
                <div className="rounded-full bg-primary/10 p-4 text-primary">
                  <Timer className="h-7 w-7" />
                </div>
                <p className="font-medium">No shifts yet</p>
              </div>
            }
          />
        </TabsContent>

        <TabsContent value="worked" className="space-y-3">
          {roster && <Worked today={roster.today} timezone={roster.timezone} />}
        </TabsContent>

        <TabsContent value="settings">
          {roster && (
            <ShiftSettings key={roster.timezone} timezone={roster.timezone} canManage={canManage} />
          )}
        </TabsContent>
      </Tabs>

      <TemplateDialog
        open={templateDialog.open}
        onOpenChange={(open) => setTemplateDialog((s) => ({ ...s, open }))}
        template={templateDialog.row}
      />
      {roster && canManage && (
        <>
          <AssignDialog preset={assigning} onClose={() => setAssigning(null)} roster={roster} />
          <ShiftDayDialog entry={opened} onClose={() => setOpened(null)} roster={roster} />
        </>
      )}
    </div>
  )
}

function Worked({ today, timezone }: { today: string; timezone: string }) {
  const query = useAttendance(addDays(today, -ATTENDANCE_DAYS))
  if (query.isError) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="text-sm text-destructive">
            {getApiErrorMessage(query.error, 'Could not load who worked.')}
          </p>
          <Button variant="outline" onClick={() => query.refetch()}>
            Try again
          </Button>
        </CardContent>
      </Card>
    )
  }
  return (
    <>
      <p className="text-sm text-muted-foreground">The last {ATTENDANCE_DAYS} days.</p>
      <AttendanceTable
        rows={query.data ?? NONE}
        timezone={timezone}
        loading={query.isLoading}
        withPerson
      />
    </>
  )
}

function PeopleStrip({
  title,
  roster,
  shifts,
  empty,
  upcoming = false,
}: {
  title: string
  roster: RosterView
  shifts: ShiftOccurrence[]
  empty: string
  upcoming?: boolean
}) {
  return (
    <Card className="p-4">
      <h2 className="mb-2 text-sm font-medium text-muted-foreground">{title}</h2>
      {shifts.length === 0 ? (
        <p className="text-sm">{empty}</p>
      ) : (
        <ul className="max-h-40 space-y-1.5 overflow-y-auto">
          {shifts.map((o) => (
            <li key={`${o.assignment_id}|${o.date}`} className="flex items-center gap-2 text-sm">
              <span className={cn('h-2.5 w-2.5 shrink-0 rounded-full', COLOR_CLASS[o.color].dot)} />
              <span className="truncate font-medium">
                {personName(roster.people.find((p) => p.id === o.user_id))}
              </span>
              <span className="ml-auto whitespace-nowrap text-xs tabular-nums text-muted-foreground">
                {upcoming
                  ? `${dayLabel(o.date, { month: undefined })}, ${venueTime(o.start_at, roster.timezone)}`
                  : `${o.shift_name}, until ${venueTime(o.end_at, roster.timezone)}`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
