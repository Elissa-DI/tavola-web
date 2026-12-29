import { useNavigate } from '@tanstack/react-router'
import {
  CalendarDays,
  CircleCheck,
  CirclePause,
  Clock,
  Lock,
  ShieldCheck,
  Store,
  UserCog,
  Users,
} from 'lucide-react'
import { useMemo } from 'react'

import type { FilterValue } from '@/components/data-table/filters'
import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { ServerTable } from '@/features/audit/components/server-table'
import {
  choices,
  dayRange,
  serverFilter,
  serverSort,
  useServerTable,
} from '@/features/audit/lib/server-table'
import {
  EmptyState,
  ErrorState,
} from '@/features/platform/components/shared/screen-state'
import { useUsers, useUserSummary } from '@/features/platform/hooks/use-console'
import { usePlatformVenues } from '@/features/platform/hooks/use-platform-venues'
import type { PlatformUser } from '@/features/platform/interfaces/console'
import { ACCOUNT_STATUS_META } from '@/features/platform/lib/meta'
import { userColumns } from '@/features/platform/table/user-columns'

function toParams(id: string, value: FilterValue): [string, string][] {
  if (id === 'session') return dayRange('session_from', 'session_to', value)
  if (id === 'created') return dayRange('created_from', 'created_to', value)
  if (id === 'mfa') {
    // Both choices together mean no filter.
    return Array.isArray(value) && value.length === 1 ? [['mfa', value[0]]] : []
  }
  return choices(id, value)
}

const SORTS = [
  serverSort('name', 'Name'),
  serverSort('email', 'Email'),
  serverSort('venue', 'Venue'),
  serverSort('last_session', 'Last sign-in'),
  serverSort('created', 'Date added'),
]

/** Every user of every venue. Search, filters and pages run on the server. */
export function UsersScreen({ initialVenue }: { initialVenue?: string }) {
  const navigate = useNavigate()
  const table = useServerTable(toParams, {
    initialFilters: { values: initialVenue ? { venue: [initialVenue] } : {} },
  })
  const query = useUsers(table.params)
  const summary = useUserSummary()
  const { data: venues } = usePlatformVenues()

  const filters = useMemo(
    () => [
      serverFilter<PlatformUser>({
        id: 'status',
        label: 'Status',
        type: 'select',
        icon: CircleCheck,
        options: (['active', 'invited', 'disabled', 'locked', 'deleted'] as const).map(
          (value) => ({ value, label: ACCOUNT_STATUS_META[value].label }),
        ),
      }),
      serverFilter<PlatformUser>({
        id: 'role',
        label: 'Role',
        type: 'select',
        icon: UserCog,
        options: (summary.data?.roles ?? []).map((value) => ({ value, label: value })),
      }),
      serverFilter<PlatformUser>({
        id: 'venue',
        label: 'Venue',
        type: 'select',
        icon: Store,
        options: (venues ?? []).map((v) => ({ value: v.id, label: v.name })),
      }),
      serverFilter<PlatformUser>({
        id: 'mfa',
        label: 'Two-step sign-in',
        type: 'select',
        icon: ShieldCheck,
        options: [
          { value: 'on', label: 'On' },
          { value: 'off', label: 'Off' },
        ],
      }),
      serverFilter<PlatformUser>({
        id: 'session',
        label: 'Last sign-in',
        type: 'date',
        icon: Clock,
      }),
      serverFilter<PlatformUser>({
        id: 'created',
        label: 'Date added',
        type: 'date',
        icon: CalendarDays,
      }),
    ],
    [summary.data, venues],
  )

  const figure = (value?: number) => value ?? '—'
  const stats = summary.data

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Everyone who works at a venue on Tavola. Deleted accounts show when you filter by status."
      />
      <StatGrid
        loading={summary.isPending}
        stats={[
          { label: 'Users', value: figure(stats?.total), icon: Users, accent: 'primary' },
          {
            label: 'Active',
            value: figure(stats?.active),
            icon: CircleCheck,
            accent: 'emerald',
            hint: stats && `${stats.invited} invited`,
          },
          {
            label: 'Suspended',
            value: figure(stats?.suspended),
            icon: CirclePause,
            accent: 'amber',
          },
          { label: 'Locked', value: figure(stats?.locked), icon: Lock, accent: 'rose' },
        ]}
      />
      <ServerTable
        columns={userColumns}
        rows={query.data?.rows}
        total={query.data?.total ?? 0}
        loading={query.isPending}
        refreshing={query.isPlaceholderData}
        state={table.state}
        onStateChange={table.setState}
        searchPlaceholder="Search by name, email or venue…"
        filters={filters}
        sorts={SORTS}
        onRowClick={(user) =>
          void navigate({ to: '/admin/users/$userId', params: { userId: user.id } })
        }
        failed={query.isError}
        emptyState={
          query.isError ? (
            <ErrorState
              title="Could not load users"
              error={query.error}
              onRetry={() => void query.refetch()}
            />
          ) : (
            <EmptyState
              icon={Users}
              title="No users yet"
              description="Users appear once a venue is created."
            />
          )
        }
      />
    </div>
  )
}
