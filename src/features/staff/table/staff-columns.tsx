import type { ColumnDef } from '@tanstack/react-table'
import { Activity, CalendarDays, Clock, MailCheck, ShieldCheck, UserRound, Users } from 'lucide-react'

import type { SortOption, TableFilter } from '@/components/data-table'
import {
  OnShiftBadge,
  RoleBadges,
  StaffStatusBadge,
} from '@/features/staff/components/staff-badges'
import { StaffMenu } from '@/features/staff/components/staff-menu'
import type { StaffActions } from '@/features/staff/hooks/use-staff-actions'
import type { Staff } from '@/features/staff/interfaces'
import { dateOnly, nameOf, statusOfStaff } from '@/features/staff/lib/staff'

const YES_NO = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
]
const yesNo = (b: boolean) => (b ? 'yes' : 'no')

/** Role choices come from the people listed, so every option matches someone. */
export function staffFilters(staff: Staff[], withRemoved: boolean): TableFilter<Staff>[] {
  const roles = [...new Set(staff.flatMap((s) => s.roles.map((r) => r.name)))].sort()
  return [
    {
      id: 'role',
      label: 'Role',
      type: 'select',
      icon: Users,
      options: [
        ...roles.map((name) => ({ value: name, label: name })),
        { value: '', label: 'No role' },
      ],
      value: (s) => (s.roles.length ? s.roles.map((r) => r.name) : ''),
    },
    {
      id: 'status',
      label: 'Status',
      type: 'select',
      icon: UserRound,
      options: [
        { value: 'active', label: 'Active' },
        { value: 'invited', label: 'Invited' },
        { value: 'disabled', label: 'Suspended' },
        ...(withRemoved ? [{ value: 'deleted', label: 'Removed' }] : []),
      ],
      value: statusOfStaff,
    },
    {
      id: 'shift',
      label: 'On shift now',
      type: 'select',
      icon: Activity,
      options: YES_NO,
      value: (s) => yesNo(s.on_shift),
    },
    {
      id: 'mfa',
      label: 'Two-step sign-in',
      type: 'select',
      icon: ShieldCheck,
      options: YES_NO,
      value: (s) => yesNo(s.mfa_enabled),
    },
    {
      id: 'verified',
      label: 'Email verified',
      type: 'select',
      icon: MailCheck,
      options: YES_NO,
      value: (s) => yesNo(s.email_verified),
    },
    { id: 'joined', label: 'Joined', type: 'date', icon: CalendarDays, value: (s) => s.created_at },
    {
      id: 'seen',
      label: 'Last sign-in',
      type: 'date',
      icon: Clock,
      value: (s) => s.last_sign_in_at,
    },
  ]
}

export const staffSorts: SortOption<Staff>[] = [
  { id: 'name', label: 'Name', value: nameOf },
  { id: 'role', label: 'Role', value: (s) => s.roles.map((r) => r.name).join(', ') },
  { id: 'status', label: 'Status', value: statusOfStaff },
  { id: 'joined', label: 'Date joined', value: (s) => new Date(s.created_at).getTime() },
  {
    id: 'seen',
    label: 'Last sign-in',
    value: (s) => (s.last_sign_in_at ? new Date(s.last_sign_in_at).getTime() : null),
  },
]

export function staffColumns(actions: StaffActions, onEdit: (s: Staff) => void): ColumnDef<Staff>[] {
  const columns: ColumnDef<Staff>[] = [
    {
      id: 'name',
      header: 'Name',
      // Name, email and roles together, so the search box finds any of them.
      accessorFn: (s) =>
        `${s.first_name} ${s.last_name} ${s.email} ${s.roles.map((r) => r.name).join(' ')}`.trim(),
      cell: ({ row: { original: s } }) => (
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold uppercase text-primary">
            {nameOf(s).slice(0, 1)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium">
              {nameOf(s)}
              {actions.isMe(s) && <span className="text-muted-foreground"> (you)</span>}
            </p>
            <p className="truncate text-xs text-muted-foreground">{s.email}</p>
          </div>
        </div>
      ),
    },
    { id: 'roles', header: 'Roles', cell: ({ row }) => <RoleBadges staff={row.original} /> },
    {
      id: 'status',
      header: 'Status',
      cell: ({ row }) => <StaffStatusBadge staff={row.original} />,
    },
    {
      id: 'shift',
      header: 'Shift',
      cell: ({ row }) => <OnShiftBadge on={row.original.on_shift} />,
    },
    {
      id: 'mfa',
      header: 'Two-step sign-in',
      cell: ({ row }) =>
        row.original.mfa_enabled ? (
          <span className="inline-flex items-center gap-1 text-xs">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> On
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">Off</span>
        ),
    },
    {
      id: 'joined',
      header: 'Joined',
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-muted-foreground">
          {dateOnly(row.original.created_at)}
        </span>
      ),
    },
  ]
  if (actions.canManage) {
    columns.push({
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <StaffMenu staff={row.original} actions={actions} onEdit={onEdit} />
        </div>
      ),
    })
  }
  return columns
}
