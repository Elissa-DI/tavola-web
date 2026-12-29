import { Link } from '@tanstack/react-router'
import type { ColumnDef } from '@tanstack/react-table'
import { ShieldCheck } from 'lucide-react'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { StatusBadge } from '@/features/platform/components/shared/status-badge'
import { UserActions } from '@/features/platform/components/users/user-actions'
import type { PlatformUser } from '@/features/platform/interfaces/console'
import { formatDateTime } from '@/features/platform/lib/format'
import { ACCOUNT_STATUS_META } from '@/features/platform/lib/meta'
import { initialsOf, userName, userState } from '@/features/platform/lib/users'

export const userColumns: ColumnDef<PlatformUser>[] = [
  {
    id: 'name',
    header: 'User',
    cell: ({ row: { original: user } }) => (
      <div className="flex min-w-52 items-center gap-3">
        <Avatar className="h-9 w-9">
          <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
            {initialsOf(userName(user))}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <Link
            to="/admin/users/$userId"
            params={{ userId: user.id }}
            className="font-medium underline-offset-4 hover:underline"
          >
            {userName(user)}
          </Link>
          <div className="truncate text-xs text-muted-foreground">{user.email}</div>
        </div>
      </div>
    ),
  },
  {
    id: 'venue',
    header: 'Venue',
    cell: ({ row }) => <span className="whitespace-nowrap">{row.original.venue_name}</span>,
  },
  {
    id: 'roles',
    header: 'Roles',
    cell: ({ row }) =>
      row.original.roles.join(', ') || <span className="text-muted-foreground">None</span>,
  },
  {
    id: 'status',
    header: 'Status',
    cell: ({ row }) => <StatusBadge meta={ACCOUNT_STATUS_META[userState(row.original)]} />,
  },
  {
    id: 'mfa',
    header: 'Two-step',
    cell: ({ row }) =>
      row.original.mfa_enabled ? (
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden /> On
        </span>
      ) : (
        <span className="text-muted-foreground">Off</span>
      ),
  },
  {
    id: 'last_session',
    header: 'Last sign-in',
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-muted-foreground">
        {row.original.last_session_at ? formatDateTime(row.original.last_session_at) : 'Never'}
      </span>
    ),
  },
  {
    id: 'actions',
    header: () => <div className="text-right">Actions</div>,
    cell: ({ row }) => (
      <div className="flex justify-end">
        <UserActions user={row.original} compact />
      </div>
    ),
  },
]
