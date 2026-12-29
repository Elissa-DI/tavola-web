import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowLeft,
  CalendarClock,
  History,
  LogOut,
  MonitorSmartphone,
  Pencil,
  RotateCcw,
  Send,
  UserRound,
} from 'lucide-react'

import { hasPermission } from '@/lib/access-control'
import { getApiErrorMessage, statusOf } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import { usePermissions } from '@/store/store.hooks'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { UpcomingShifts } from '@/features/shifts/components/person-shifts'
import { AttendanceTable } from '@/features/shifts/components/attendance-table'
import { usePersonShifts } from '@/features/shifts/hooks/use-shifts'
import { EditStaffDialog } from '@/features/staff/components/edit-staff-dialog'
import {
  OnShiftBadge,
  RoleBadges,
  StaffStatusBadge,
} from '@/features/staff/components/staff-badges'
import { StaffMenu } from '@/features/staff/components/staff-menu'
import { useStaffPerson } from '@/features/staff/hooks/use-staff'
import { useStaffActions } from '@/features/staff/hooks/use-staff-actions'
import type { Staff, StaffActivity, StaffSession } from '@/features/staff/interfaces'
import { dateOnly, dateTime, nameOf } from '@/features/staff/lib/staff'

export function StaffDetailScreen({ userId }: { userId: string }) {
  const perms = usePermissions()
  const actions = useStaffActions()
  const query = useStaffPerson(userId)
  const s = query.data
  const [editing, setEditing] = useState<Staff | null>(null)
  const shiftsQuery = usePersonShifts(
    userId,
    hasPermission(perms, 'shifts.view') && Boolean(s && !s.deleted_at),
  )
  const shifts = shiftsQuery.data?.enabled ? shiftsQuery.data : undefined

  const back = (
    <Button asChild variant="ghost" size="sm" className="-ml-3">
      <Link to="/staff">
        <ArrowLeft className="h-4 w-4" /> Staff
      </Link>
    </Button>
  )

  if (query.isError && !s) {
    const missing = [400, 404].includes(statusOf(query.error) ?? 0)
    return (
      <div className="space-y-4">
        {back}
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-sm text-destructive">
              {missing
                ? 'There is nobody here with that link.'
                : getApiErrorMessage(query.error, 'Could not load this person.')}
            </p>
            {!missing && (
              <Button variant="outline" onClick={() => query.refetch()}>
                Try again
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }
  if (!s) {
    return (
      <div className="space-y-4">
        {back}
        <Skeleton className="h-28 rounded-xl" />
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-72 rounded-xl lg:col-span-2" />
        </div>
      </div>
    )
  }

  const mayChange = actions.mayChange(s)
  const facts: [string, React.ReactNode][] = [
    ['Email', <span key="e" className="break-all">{s.email}</span>],
    ['Email verified', s.email_verified ? 'Yes' : 'Not yet'],
    ['Two-step sign-in', s.mfa_enabled ? 'On' : 'Off'],
    ['Joined', dateOnly(s.created_at)],
    ['Last sign-in', s.last_sign_in_at ? dateTime(s.last_sign_in_at) : 'Never'],
    ...(s.deleted_at ? ([['Removed', dateTime(s.deleted_at)]] as [string, string][]) : []),
  ]

  return (
    <div className="space-y-4">
      {back}
      <Card>
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-2xl font-semibold uppercase text-primary">
            {nameOf(s).slice(0, 1)}
          </span>
          <div className="min-w-0 flex-1 space-y-1.5">
            <h1 className="flex flex-wrap items-center gap-2 text-2xl font-semibold tracking-tight">
              <span className="truncate">{nameOf(s)}</span>
              <StaffStatusBadge staff={s} />
            </h1>
            <div className="flex flex-wrap items-center gap-3">
              <RoleBadges staff={s} />
              {!s.deleted_at && <OnShiftBadge on={s.on_shift} />}
            </div>
          </div>
          {mayChange && (
            <div className="flex flex-wrap items-center gap-2">
              {s.deleted_at ? (
                <Button disabled={actions.busy} onClick={() => actions.restore(s)}>
                  <RotateCcw className="h-4 w-4" /> Restore
                </Button>
              ) : (
                <>
                  {s.status === 'invited' && !actions.isMe(s) && (
                    <Button
                      variant="outline"
                      disabled={actions.busy}
                      onClick={() => actions.resendInvite(s)}
                    >
                      <Send className="h-4 w-4" /> Send invitation again
                    </Button>
                  )}
                  <Button onClick={() => setEditing(s)}>
                    <Pencil className="h-4 w-4" /> Edit
                  </Button>
                  <StaffMenu staff={s} actions={actions} onEdit={setEditing} />
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <div className="space-y-4">
          <Section icon={UserRound} title="Profile">
            <dl className="space-y-3 text-sm">
              {facts.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="shrink-0 text-muted-foreground">{label}</dt>
                  <dd className="text-right">{value}</dd>
                </div>
              ))}
            </dl>
          </Section>
          {actions.canManage && !s.deleted_at && (
            <Section
              icon={MonitorSmartphone}
              title="Signed in on"
              action={
                mayChange && !actions.isMe(s) && s.sessions.length > 0 ? (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={actions.busy}
                    onClick={() => actions.forceLogout(s)}
                  >
                    <LogOut className="h-4 w-4" /> Sign out
                  </Button>
                ) : undefined
              }
            >
              <Sessions sessions={s.sessions} />
            </Section>
          )}
        </div>

        <div className="space-y-4 lg:col-span-2">
          {shiftsQuery.isLoading && <Skeleton className="h-64 rounded-xl" />}
          {shifts && (
            <Section icon={CalendarClock} title="Shifts">
              <div className="space-y-6">
                <UpcomingShifts shifts={shifts} />
                <div className="space-y-2">
                  <h3 className="text-sm font-medium">Worked in the last 30 days</h3>
                  <AttendanceTable rows={shifts.worked} timezone={shifts.timezone} />
                </div>
              </div>
            </Section>
          )}
          {hasPermission(perms, 'audit.view') && (
            <Section icon={History} title="Recent changes they made">
              <ActivityList activity={s.activity} />
            </Section>
          )}
        </div>
      </div>

      <EditStaffDialog
        staff={editing}
        onClose={() => setEditing(null)}
        isMe={actions.isMe(s)}
      />
    </div>
  )
}

function Section({
  icon: Icon,
  title,
  action,
  children,
}: {
  icon: typeof UserRound
  title: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-2 space-y-0">
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon className="h-4 w-4 text-primary" /> {title}
        </CardTitle>
        {action}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

const BROWSERS: [RegExp, string][] = [
  [/Edg\//, 'Edge'],
  [/OPR\//, 'Opera'],
  [/Firefox\//, 'Firefox'],
  [/Chrome\//, 'Chrome'],
  [/Safari\//, 'Safari'],
]
const SYSTEMS: [RegExp, string][] = [
  [/iPhone|iPad/, 'iOS'],
  [/Android/, 'Android'],
  [/Windows/, 'Windows'],
  [/Mac OS/, 'macOS'],
  [/Linux/, 'Linux'],
]
function deviceName(agent: string) {
  const find = (list: [RegExp, string][]) => list.find(([re]) => re.test(agent))?.[1]
  return [find(BROWSERS), find(SYSTEMS)].filter(Boolean).join(' on ') || 'Unknown device'
}

function Sessions({ sessions }: { sessions: StaffSession[] }) {
  if (sessions.length === 0) {
    return <p className="text-sm text-muted-foreground">Not signed in anywhere.</p>
  }
  return (
    <ul className="max-h-72 space-y-3 overflow-y-auto">
      {sessions.map((x) => (
        <li key={x.id} className="text-sm" title={x.user_agent}>
          <p className="font-medium">{deviceName(x.user_agent)}</p>
          <p className="text-xs text-muted-foreground">
            {x.ip}, since {dateTime(x.created_at)}
          </p>
        </li>
      ))}
    </ul>
  )
}

function ActivityList({ activity }: { activity: StaffActivity[] }) {
  if (activity.length === 0) {
    return <p className="text-sm text-muted-foreground">Nothing yet.</p>
  }
  return (
    <ul className="max-h-96 divide-y overflow-y-auto">
      {activity.map((a, i) => (
        <li key={`${a.created_at}|${i}`} className="flex items-center gap-3 py-2 text-sm">
          <span className={cn('min-w-0 flex-1 truncate', a.status >= 400 && 'text-muted-foreground')}>
            {a.action || a.path}
          </span>
          {a.status >= 400 && <Badge variant="outline">Refused</Badge>}
          <span className="whitespace-nowrap text-xs text-muted-foreground">
            {dateTime(a.created_at)}
          </span>
        </li>
      ))}
    </ul>
  )
}
