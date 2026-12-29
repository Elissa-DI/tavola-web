import { Link } from '@tanstack/react-router'
import { ArrowLeft, SearchX } from 'lucide-react'

import { useConfirm } from '@/components/confirm-dialog'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { AuditTable, useAuditTable } from '@/features/audit'
import {
  DetailItem,
  DetailList,
} from '@/features/platform/components/shared/detail-list'
import {
  EmptyState,
  ErrorState,
} from '@/features/platform/components/shared/screen-state'
import { SessionsList } from '@/features/platform/components/shared/sessions-list'
import { StatusBadge } from '@/features/platform/components/shared/status-badge'
import {
  useRevokeUserSession,
  useUser,
  useUserSessions,
} from '@/features/platform/hooks/use-console'
import type { PlatformUser } from '@/features/platform/interfaces/console'
import { formatDate, formatDateTime } from '@/features/platform/lib/format'
import { ACCOUNT_STATUS_META } from '@/features/platform/lib/meta'
import { run } from '@/features/platform/lib/run'
import { userName, userState } from '@/features/platform/lib/users'
import { statusOf } from '@/lib/api-error'
import { UserActions } from './user-actions'

export function UserDetail({ userId }: { userId: string }) {
  const query = useUser(userId)
  const missing = [400, 404].includes(statusOf(query.error) ?? 0)

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild className="-ml-3">
        <Link to="/admin/users">
          <ArrowLeft /> Users
        </Link>
      </Button>
      {query.data ? (
        <UserContent user={query.data} />
      ) : query.isError ? (
        <Card>
          {missing ? (
            <EmptyState
              icon={SearchX}
              title="User not found"
              description="The link is wrong, or the account was erased."
            />
          ) : (
            <ErrorState
              title="Could not load this user"
              error={query.error}
              onRetry={() => void query.refetch()}
            />
          )}
        </Card>
      ) : (
        <div className="space-y-6" role="status" aria-label="Loading user">
          <Skeleton className="h-8 w-56" />
          <div className="grid gap-6 lg:grid-cols-3">
            <Skeleton className="h-80" />
            <Skeleton className="h-80 lg:col-span-2" />
          </div>
        </div>
      )}
    </div>
  )
}

function UserContent({ user }: { user: PlatformUser }) {
  return (
    <>
      <PageHeader
        title={userName(user)}
        description={`${user.roles.join(', ') || 'No role'} at ${user.venue_name}`}
        actions={<UserActions user={user} />}
      />
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Account</CardTitle>
          </CardHeader>
          <CardContent>
            <DetailList>
              <DetailItem label="Status">
                <StatusBadge meta={ACCOUNT_STATUS_META[userState(user)]} />
              </DetailItem>
              {user.locked_until && (
                <DetailItem label="Locked until">{formatDateTime(user.locked_until)}</DetailItem>
              )}
              {user.deleted_at && (
                <DetailItem label="Deleted">{formatDateTime(user.deleted_at)}</DetailItem>
              )}
              <DetailItem label="Email">
                <span className="break-all">{user.email}</span>
              </DetailItem>
              <DetailItem label="Email verified">
                {user.email_verified ? 'Yes' : 'No'}
              </DetailItem>
              <DetailItem label="Venue">
                {user.venue_deleted ? (
                  `${user.venue_name} (deleted)`
                ) : (
                  <Link
                    to="/admin/venues/$venueId"
                    params={{ venueId: user.venue_id }}
                    className="text-primary underline-offset-4 hover:underline"
                  >
                    {user.venue_name}
                  </Link>
                )}
              </DetailItem>
              <DetailItem label="Two-step sign-in">{user.mfa_enabled ? 'On' : 'Off'}</DetailItem>
              <DetailItem label="Password">
                {user.must_change_password ? 'Not chosen yet' : 'Set by the user'}
              </DetailItem>
              <DetailItem label="Last sign-in">
                {user.last_session_at ? formatDateTime(user.last_session_at) : 'Never'}
              </DetailItem>
              <DetailItem label="Added">{formatDate(user.created_at)}</DetailItem>
            </DetailList>
          </CardContent>
        </Card>
        <SessionsCard user={user} />
      </div>
      <RecentActivity userId={user.id} />
    </>
  )
}

function SessionsCard({ user }: { user: PlatformUser }) {
  const query = useUserSessions(user.id)
  const revoke = useRevokeUserSession(user.id)
  const confirm = useConfirm()

  const onRevoke = async (id: string) => {
    const ok = await confirm({
      title: 'Sign out this device?',
      description: `${userName(user)} has to sign in again on it.`,
      confirmLabel: 'Sign out device',
      tone: 'destructive',
    })
    if (ok) await run(revoke.mutateAsync(id), 'Device signed out', 'Could not sign out the device')
  }

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle className="text-base">Sessions</CardTitle>
        <CardDescription>The latest sign-ins, on up to 50 devices.</CardDescription>
      </CardHeader>
      <CardContent className="max-h-[26rem] overflow-y-auto">
        <SessionsList
          sessions={query.data}
          error={query.error}
          onRetry={() => void query.refetch()}
          onRevoke={(session) => void onRevoke(session.id)}
          revoking={revoke.isPending}
        />
      </CardContent>
    </Card>
  )
}

function RecentActivity({ userId }: { userId: string }) {
  const table = useAuditTable('platform', userId)
  return (
    <section className="space-y-3">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-tight">Recent activity</h2>
        <p className="text-sm text-muted-foreground">
          What this user did, what was done to the account, and failed sign-ins.
        </p>
      </div>
      <AuditTable source="platform" table={table} />
    </section>
  )
}
