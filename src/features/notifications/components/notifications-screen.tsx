import type { ColumnDef } from '@tanstack/react-table'
import { formatDistanceToNow, isToday } from 'date-fns'
import {
  ArrowUpRight,
  Bell,
  BellOff,
  BellRing,
  CalendarDays,
  Check,
  CheckCheck,
  ClipboardList,
  KeyRound,
  type LucideIcon,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'

import { DataTable } from '@/components/data-table'
import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { Button } from '@/components/ui/button'
import {
  useMarkNotificationRead,
  useNotifications,
} from '@/features/notifications/hooks/use-notifications'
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

export function NotificationsScreen() {
  const { data, isLoading, isError, error, refetch } = useNotifications()
  const { mutate: markRead, mutateAsync: markReadAsync } = useMarkNotificationRead()
  const open = useOpenNotification()
  const [markingAll, setMarkingAll] = useState(false)

  const items = useMemo(() => data ?? [], [data])
  const unread = items.filter((n) => !n.read_at)

  // The API marks one notification at a time.
  const markAllRead = async () => {
    setMarkingAll(true)
    const results = await Promise.allSettled(unread.map((n) => markReadAsync(n.id)))
    setMarkingAll(false)
    const failed = results.filter((r) => r.status === 'rejected').length
    if (failed) toast.error(`${failed} could not be marked as read`)
    else toast.success('All notifications marked as read')
  }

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
                  n.read_at ? 'bg-muted text-muted-foreground' : 'bg-primary/10 text-primary',
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className={cn('flex items-center gap-2', !n.read_at && 'font-semibold')}>
                  {n.title}
                  {!n.read_at && (
                    <>
                      <span className="h-2 w-2 rounded-full bg-primary" aria-hidden />
                      <span className="sr-only">Unread</span>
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
            {!n.read_at && (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Mark as read"
                title="Mark as read"
                onClick={() => markRead(n.id)}
              >
                <Check className="h-4 w-4" />
              </Button>
            )}
            {n.web_link && (
              <Button variant="outline" size="sm" onClick={() => open(n)}>
                Open <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        ),
      },
    ],
    [markRead, open],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Alerts for you, delivered live while you are signed in."
        actions={
          <Button
            onClick={() => void markAllRead()}
            disabled={markingAll || unread.length === 0}
          >
            <CheckCheck className="h-4 w-4" />
            {markingAll ? 'Marking…' : 'Mark all as read'}
          </Button>
        }
      />

      <StatGrid
        loading={isLoading}
        columns={3}
        stats={[
          { label: 'Unread', value: unread.length, icon: BellRing, accent: 'amber' },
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
        searchPlaceholder="Search notifications…"
        onRowClick={open}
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
