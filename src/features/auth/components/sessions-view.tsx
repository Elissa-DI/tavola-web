import { useState } from 'react'
import { LogOut, Monitor, Smartphone } from 'lucide-react'
import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { getApiErrorMessage } from '@/lib/api-error'
import {
  useRevokeOtherSessions,
  useRevokeSession,
  useSessions,
} from '@/features/auth/hooks/use-auth'
import type { SessionInfo } from '@/features/auth/interfaces'

function formatDate(value?: string) {
  if (!value) return '—'
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString()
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
  [/Mac OS X/, 'macOS'],
  [/Linux/, 'Linux'],
]

/** "Chrome on Windows"; falls back to the raw user agent. */
function deviceName(userAgent?: string) {
  if (!userAgent) return 'Unknown device'
  const match = (list: [RegExp, string][]) => list.find(([re]) => re.test(userAgent))?.[1]
  const browser = match(BROWSERS)
  const system = match(SYSTEMS)
  return [browser, system].filter(Boolean).join(' on ') || userAgent
}

function SessionRow({
  session,
  onRevoke,
  revoking,
}: {
  session: SessionInfo
  onRevoke: (id: string) => void
  revoking: boolean
}) {
  const DeviceIcon = /Mobile|Android|iPhone|iPad/.test(session.user_agent ?? '')
    ? Smartphone
    : Monitor
  return (
    <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <DeviceIcon className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium" title={session.user_agent}>
              {deviceName(session.user_agent)}
            </span>
            {session.current && <Badge variant="secondary">This device</Badge>}
          </div>
          <p className="text-xs text-muted-foreground">
            {session.ip ? `${session.ip} · ` : ''}
            Signed in {formatDate(session.created_at)}
          </p>
        </div>
      </div>
      {!session.current && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => onRevoke(session.id)}
          disabled={revoking}
        >
          <LogOut className="h-4 w-4" /> {revoking ? 'Signing out…' : 'Sign out'}
        </Button>
      )}
    </div>
  )
}

export function SessionsView() {
  const sessions = useSessions()
  const revoke = useRevokeSession()
  const revokeOthers = useRevokeOtherSessions()
  const confirm = useConfirm()
  const [revokingId, setRevokingId] = useState<string | null>(null)

  // The API also returns revoked and expired sessions.
  const list = (sessions.data ?? []).filter((s) => s.active)
  const hasOthers = list.some((s) => !s.current)

  const handleRevoke = async (id: string) => {
    const ok = await confirm({
      title: 'Sign out this device?',
      description: 'It will need to sign in again to use Tavola.',
      confirmLabel: 'Sign out device',
      tone: 'destructive',
    })
    if (!ok) return
    setRevokingId(id)
    try {
      await revoke.mutateAsync(id)
      toast.success('Session revoked')
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not revoke the session'))
    } finally {
      setRevokingId(null)
    }
  }

  const handleRevokeOthers = async () => {
    const ok = await confirm({
      title: 'Log out everywhere else?',
      description:
        "This signs out every session except the one on this device. You'll stay signed in here.",
      confirmLabel: 'Log out others',
      tone: 'destructive',
    })
    if (!ok) return
    try {
      await revokeOthers.mutateAsync()
      toast.success('Signed out of all other sessions')
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not sign out other sessions'))
    }
  }

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
        <div className="space-y-1.5">
          <CardTitle className="text-base">Active sessions</CardTitle>
          <CardDescription>
            Devices currently signed in to your account. Revoke anything you
            don't recognise.
          </CardDescription>
        </div>
        {hasOthers && (
          <Button
            variant="outline"
            size="sm"
            disabled={revokeOthers.isPending}
            onClick={() => void handleRevokeOthers()}
          >
            <LogOut className="h-4 w-4" />
            {revokeOthers.isPending ? 'Signing out…' : 'Log out everywhere else'}
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {sessions.isLoading && (
          <div className="space-y-3 py-2">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        )}

        {sessions.isError && (
          <div className="flex flex-col items-start gap-3 py-4">
            <p className="text-sm text-destructive">
              {getApiErrorMessage(sessions.error, 'Could not load your sessions')}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void sessions.refetch()}
            >
              Try again
            </Button>
          </div>
        )}

        {sessions.isSuccess && list.length === 0 && (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No active sessions found.
          </p>
        )}

        {sessions.isSuccess && list.length > 0 && (
          <div className="divide-y">
            {list.map((session) => (
              <SessionRow
                key={session.id}
                session={session}
                onRevoke={(id) => void handleRevoke(id)}
                revoking={revokingId === session.id}
              />
            ))}
          </div>
        )}

      </CardContent>
    </Card>
  )
}
