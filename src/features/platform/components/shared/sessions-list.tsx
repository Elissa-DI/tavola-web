import { LogOut, Monitor, MonitorOff, Smartphone } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { deviceName, isMobileDevice } from '@/features/audit/lib/device'
import type { ConsoleSession } from '@/features/platform/interfaces/console'
import { formatDateTime } from '@/features/platform/lib/format'
import { EmptyState, ErrorState } from './screen-state'

interface SessionsListProps {
  sessions: ConsoleSession[] | undefined
  error: unknown
  onRetry: () => void
  onRevoke: (session: ConsoleSession) => void
  revoking: boolean
}

/** Sign-ins, newest first; the active ones can be ended. */
export function SessionsList({
  sessions,
  error,
  onRetry,
  onRevoke,
  revoking,
}: SessionsListProps) {
  if (!sessions) {
    return error ? (
      <ErrorState title="Could not load the sessions" error={error} onRetry={onRetry} />
    ) : (
      <div className="space-y-3" role="status" aria-label="Loading sessions">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    )
  }
  if (sessions.length === 0) {
    return <EmptyState icon={MonitorOff} title="Never signed in" />
  }
  return (
    <ul className="divide-y">
      {sessions.map((session) => {
        const Icon = isMobileDevice(session.user_agent) ? Smartphone : Monitor
        return (
          <li key={session.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
            <Icon className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
                <span className="truncate" title={session.user_agent}>
                  {deviceName(session.user_agent)}
                </span>
                {session.current && <Badge variant="secondary">This device</Badge>}
                {!session.active && (
                  <Badge variant="outline" className="font-normal text-muted-foreground">
                    {session.revoked_at ? 'Signed out' : 'Expired'}
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {[session.ip, `signed in ${formatDateTime(session.created_at)}`]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            </div>
            {session.active && !session.current && (
              <Button
                variant="outline"
                size="sm"
                disabled={revoking}
                onClick={() => onRevoke(session)}
              >
                <LogOut /> Sign out
              </Button>
            )}
          </li>
        )
      })}
    </ul>
  )
}
