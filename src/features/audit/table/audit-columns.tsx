import type { ColumnDef } from '@tanstack/react-table'
import { CircleCheck, CircleX, type LucideIcon, QrCode, ShieldCheck, User, UserX } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import type { ActorType, AuditEntry } from '@/features/audit/interfaces'
import { deviceName } from '@/features/audit/lib/device'
import { cn } from '@/lib/utils'

export const ACTOR_META: Record<ActorType, { label: string; icon: LucideIcon }> = {
  user: { label: 'Venue user', icon: User },
  platform: { label: 'Platform admin', icon: ShieldCheck },
  guest: { label: 'Guest', icon: QrCode },
  anonymous: { label: 'Not signed in', icon: UserX },
}

export const formatWhen = (iso: string): string =>
  new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'medium' })

export function ResultBadge({ status }: { status: number }) {
  const failed = status >= 400
  const Icon = failed ? CircleX : CircleCheck
  return (
    <Badge
      variant="outline"
      className={cn(
        'gap-1 whitespace-nowrap border-transparent',
        failed
          ? 'bg-rose-500/15 text-rose-700 dark:text-rose-400'
          : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
      )}
    >
      <Icon className="h-3 w-3" aria-hidden /> {failed ? 'Failed' : 'Success'}
    </Badge>
  )
}

const columns: Record<'when' | 'actor' | 'action' | 'venue' | 'result' | 'from', ColumnDef<AuditEntry>> = {
  when: {
    id: 'time',
    header: 'When',
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-muted-foreground">
        {formatWhen(row.original.created_at)}
      </span>
    ),
  },
  actor: {
    id: 'actor',
    header: 'Who',
    cell: ({ row }) => {
      const { actor_type, actor_email } = row.original
      const { label, icon: Icon } = ACTOR_META[actor_type]
      return (
        <div className="flex min-w-44 items-center gap-2.5">
          <Icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
          <div className="min-w-0">
            <div className="truncate font-medium">{actor_email || label}</div>
            {actor_email && <div className="text-xs text-muted-foreground">{label}</div>}
          </div>
        </div>
      )
    },
  },
  action: {
    id: 'action',
    header: 'Action',
    cell: ({ row }) => <span className="whitespace-nowrap">{row.original.action}</span>,
  },
  venue: {
    id: 'venue',
    header: 'Venue',
    cell: ({ row }) =>
      row.original.venue_name || <span className="text-muted-foreground">None</span>,
  },
  result: {
    id: 'status',
    header: 'Result',
    cell: ({ row }) => <ResultBadge status={row.original.status} />,
  },
  from: {
    id: 'from',
    header: 'From',
    cell: ({ row }) => {
      const { ip, user_agent } = row.original
      if (!ip && !user_agent) return <span className="text-muted-foreground">Not shown</span>
      return (
        <div className="max-w-48">
          <div className="truncate" title={user_agent}>
            {deviceName(user_agent)}
          </div>
          <div className="font-mono text-xs text-muted-foreground">{ip}</div>
        </div>
      )
    },
  },
}

export const venueAuditColumns = [
  columns.when,
  columns.actor,
  columns.action,
  columns.result,
  columns.from,
]
export const platformAuditColumns = [
  columns.when,
  columns.actor,
  columns.action,
  columns.venue,
  columns.result,
  columns.from,
]
