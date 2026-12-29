import { Link } from '@tanstack/react-router'
import type { ColumnDef } from '@tanstack/react-table'
import {
  CalendarDays,
  CircleCheck,
  CirclePause,
  Clock,
  Mail,
  ShieldCheck,
  UserPlus,
  UserRound,
} from 'lucide-react'
import { useState } from 'react'

import { DataTable, type SortOption, type TableFilter } from '@/components/data-table'
import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ErrorState } from '@/features/platform/components/shared/screen-state'
import { StatusBadge } from '@/features/platform/components/shared/status-badge'
import { useAdmins } from '@/features/platform/hooks/use-console'
import { usePlatformAdmin } from '@/features/platform/hooks/use-platform-auth'
import type { PlatformAdminRow } from '@/features/platform/interfaces/console'
import { formatDate, formatDateTime } from '@/features/platform/lib/format'
import { ACCOUNT_STATUS_META } from '@/features/platform/lib/meta'
import { initialsOf } from '@/features/platform/lib/users'
import { AdminActions, isLocked } from './admin-actions'
import { InviteAdminDialog } from './invite-admin-dialog'

const stateOf = (admin: PlatformAdminRow) =>
  isLocked(admin) ? 'locked' : (admin.status as 'active' | 'invited' | 'disabled')

const columns: ColumnDef<PlatformAdminRow>[] = [
  {
    id: 'admin',
    accessorFn: (admin) => `${admin.name} ${admin.email}`,
    header: 'Admin',
    cell: ({ row }) => <AdminCell admin={row.original} />,
  },
  {
    id: 'status',
    header: 'Status',
    cell: ({ row }) => <StatusBadge meta={ACCOUNT_STATUS_META[stateOf(row.original)]} />,
  },
  {
    id: 'sessions',
    header: 'Signed-in devices',
    cell: ({ row }) => <span className="tabular-nums">{row.original.active_sessions}</span>,
  },
  {
    id: 'last',
    header: 'Last sign-in',
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-muted-foreground">
        {row.original.last_session_at ? formatDateTime(row.original.last_session_at) : 'Never'}
      </span>
    ),
  },
  {
    id: 'created',
    header: 'Added',
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-muted-foreground">
        {formatDate(row.original.created_at)}
      </span>
    ),
  },
  {
    id: 'actions',
    header: () => <div className="text-right">Actions</div>,
    cell: ({ row }) => <ActionsCell admin={row.original} />,
  },
]

function AdminCell({ admin }: { admin: PlatformAdminRow }) {
  const me = usePlatformAdmin()
  return (
    <div className="flex min-w-52 items-center gap-3">
      <Avatar className="h-9 w-9">
        <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
          {initialsOf(admin.name || admin.email)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <div className="flex items-center gap-2 font-medium">
          {admin.name || admin.email}
          {me?.id === admin.id && <Badge variant="secondary">You</Badge>}
        </div>
        <div className="truncate text-xs text-muted-foreground">{admin.email}</div>
      </div>
    </div>
  )
}

function ActionsCell({ admin }: { admin: PlatformAdminRow }) {
  const me = usePlatformAdmin()
  return (
    <div className="flex justify-end">
      {me?.id === admin.id ? (
        <Button asChild size="icon" variant="ghost" title="Your profile">
          <Link to="/admin/profile" aria-label="Your profile">
            <UserRound />
          </Link>
        </Button>
      ) : (
        <AdminActions admin={admin} />
      )}
    </div>
  )
}

const FILTERS: TableFilter<PlatformAdminRow>[] = [
  {
    id: 'status',
    label: 'Status',
    type: 'select',
    icon: CircleCheck,
    options: (['active', 'invited', 'disabled', 'locked'] as const).map((value) => ({
      value,
      label: ACCOUNT_STATUS_META[value].label,
    })),
    value: stateOf,
  },
  {
    id: 'last',
    label: 'Last sign-in',
    type: 'date',
    icon: Clock,
    value: (admin) => admin.last_session_at,
  },
  {
    id: 'created',
    label: 'Date added',
    type: 'date',
    icon: CalendarDays,
    value: (admin) => admin.created_at,
  },
]
const SORTS: SortOption<PlatformAdminRow>[] = [
  { id: 'name', label: 'Name', value: (admin) => admin.name },
  { id: 'email', label: 'Email', value: (admin) => admin.email },
  { id: 'last', label: 'Last sign-in', value: (admin) => admin.last_session_at },
  { id: 'created', label: 'Date added', value: (admin) => admin.created_at },
]

export function AdminsScreen() {
  const query = useAdmins()
  const [inviting, setInviting] = useState(false)
  const count = (status?: string) =>
    query.data?.filter((a) => !status || a.status === status).length ?? '—'

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform admins"
        description="The people at Tavola who can open this console."
        actions={
          <Button onClick={() => setInviting(true)}>
            <UserPlus /> Invite admin
          </Button>
        }
      />
      <StatGrid
        loading={query.isPending}
        stats={[
          { label: 'Admins', value: count(), icon: ShieldCheck, accent: 'primary' },
          { label: 'Active', value: count('active'), icon: CircleCheck, accent: 'emerald' },
          { label: 'Invited', value: count('invited'), icon: Mail, accent: 'sky' },
          { label: 'Suspended', value: count('disabled'), icon: CirclePause, accent: 'amber' },
        ]}
      />
      <DataTable
        columns={columns}
        data={query.data ?? []}
        loading={query.isPending}
        searchColumn="admin"
        searchPlaceholder="Search by name or email…"
        filters={FILTERS}
        sorts={SORTS}
        emptyState={
          query.isError ? (
            <ErrorState
              title="Could not load admins"
              error={query.error}
              onRetry={() => void query.refetch()}
            />
          ) : undefined
        }
      />
      <InviteAdminDialog open={inviting} onOpenChange={setInviting} />
    </div>
  )
}
