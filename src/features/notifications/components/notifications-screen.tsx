import type { ColumnDef } from '@tanstack/react-table'
import { formatDistanceToNow, isToday } from 'date-fns'
import {
  ArrowUpRight,
  Bell,
  BellOff,
  BellRing,
  CalendarDays,
  ClipboardList,
  KeyRound,
  type LucideIcon,
} from 'lucide-react'
import { useMemo } from 'react'

import { DataTable, type SortOption, type TableFilter } from '@/components/data-table'
import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { Button } from '@/components/ui/button'
import { useNotifications } from '@/features/notifications/hooks/use-notifications'
import { useSeen } from '@/features/notifications/hooks/use-seen'
import { useOpenNotification } from '@/features/notifications/hooks/use-open-notification'
import type { NotificationItem } from '@/features/notifications/interfaces'
import { getApiErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/utils'

function iconFor(link?: string | null): LucideIcon {
  if (link?.startsWith('/calls')) return BellRing
  if (link?.startsWith('/orders')) return ClipboardList
  if (link?.includes('password')) return KeyRound
  return Bell
}

const FILTERS: TableFilter<NotificationItem>[] = [
  {
    id: 'about',
    label: 'About',
    type: 'select',
    icon: Bell,
    options: [
      { value: 'calls', label: 'Waiter calls' },
      { value: 'orders', label: 'Orders' },
      { value: 'other', label: 'Everything else' },
    ],
    value: (n) =>
      n.web_link?.startsWith('/calls')
        ? 'calls'
        : n.web_link?.startsWith('/orders')
          ? 'orders'
          : 'other',
  },
  { id: 'date', label: 'Received', type: 'date', icon: CalendarDays, value: (n) => n.created_at },
  { id: 'time', label: 'Time of day', type: 'time', icon: CalendarDays, value: (n) => n.created_at },
]
const SORTS: SortOption<NotificationItem>[] = [
  { id: 'received', label: 'Received', value: (n) => n.created_at },
  { id: 'title', label: 'Title', value: (n) => n.title },
]

export function NotificationsScreen() {
  const { data, isLoading, isError, error, refetch } = useNotifications()
  const open = useOpenNotification()

  const items = useMemo(() => data ?? [], [data])
  // Opening this page is reading them; the new ones stay marked until you leave.
  const fresh = useSeen(items, true)

  const columns = useMemo<ColumnDef<NotificationItem>[]>(
    () => [
      {
        id: 'notification',
        header: 'Notification',
        accessorFn: (n) => `${n.title} ${n.body}`,
        cell: ({ row: { original: n } }) => {
          const Icon = iconFor(n.web_link)
          return (
            <div className="flex items-start gap-3">
              <span
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                  fresh.has(n.id) ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground',
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className={cn('flex items-center gap-2', fresh.has(n.id) && 'font-semibold')}>
                  {n.title}
                  {fresh.has(n.id) && (
                    <>
                      <span className="h-2 w-2 rounded-full bg-primary" aria-hidden />
                      <span className="sr-only">New</span>
                    </>
                  )}
                </p>
                <p className="text-sm text-muted-foreground">{n.body}</p>
              </div>
            </div>
          )
        },
      },
      {
        accessorKey: 'created_at',
        header: 'Received',
        cell: ({ row: { original: n } }) => (
          <time
            dateTime={n.created_at}
            title={new Date(n.created_at).toLocaleString()}
            className="whitespace-nowrap text-sm text-muted-foreground"
          >
            {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
          </time>
        ),
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row: { original: n } }) => (
          <div className="flex justify-end gap-1">
            {n.web_link && (
              <Button variant="outline" size="sm" onClick={() => void open(n)}>
                Open <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        ),
      },
    ],
    [fresh, open],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Alerts for you, delivered live while you are signed in."
      />

      <StatGrid
        loading={isLoading}
        columns={3}
        stats={[
          { label: 'New', value: fresh.size, hint: 'Since your last visit', icon: BellRing, accent: 'amber' },
          {
            label: 'Today',
            value: items.filter((n) => isToday(new Date(n.created_at))).length,
            icon: CalendarDays,
            accent: 'sky',
          },
          { label: 'Most recent', value: items.length, icon: Bell, hint: 'Up to 100 are kept here' },
        ]}
      />

      <DataTable
        columns={columns}
        data={items}
        loading={isLoading}
        searchColumn="notification"
        filters={FILTERS}
        sorts={SORTS}
        searchPlaceholder="Search notifications…"
        onRowClick={(n) => void open(n)}
        emptyState={
          <div className="flex h-40 flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
            <BellOff className="h-7 w-7" />
            {isError ? (
              <>
                {getApiErrorMessage(error, 'Could not load your notifications')}
                <Button variant="outline" size="sm" onClick={() => void refetch()}>
                  Try again
                </Button>
              </>
            ) : (
              'No notifications yet.'
            )}
          </div>
        }
      />
    </div>
  )
}
