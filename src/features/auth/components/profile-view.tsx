import { BadgeCheck, MailWarning } from 'lucide-react'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { getApiErrorMessage } from '@/lib/api-error'
import { useSendVerifyEmail } from '@/features/auth/hooks/use-auth'
import { useCurrentUser, useCurrentVenue } from '@/store/store.hooks'

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  )
}

/**
 * Read-only profile. No profile-update endpoint exists, so fields are display
 * only; the one action is resending a verification email when unverified.
 */
export function ProfileView() {
  const user = useCurrentUser()
  const venue = useCurrentVenue()
  const sendVerify = useSendVerifyEmail()

  const fullName =
    [user?.first_name, user?.last_name].filter(Boolean).join(' ') || '—'

  const resend = async () => {
    try {
      await sendVerify.mutateAsync()
      toast.success('Verification email sent')
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not send the verification email'))
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Your details</CardTitle>
          <CardDescription>
            Managed by your venue administrator. Contact them to change your name
            or email.
          </CardDescription>
        </CardHeader>
        <CardContent className="divide-y">
          <Row label="Name" value={fullName} />
          <Row
            label="Email"
            value={
              <span className="flex items-center gap-2">
                {user?.email ?? '—'}
                {user?.email_verified ? (
                  <Badge variant="secondary" className="gap-1">
                    <BadgeCheck className="h-3 w-3" /> Verified
                  </Badge>
                ) : (
                  <Badge variant="outline" className="gap-1 text-muted-foreground">
                    <MailWarning className="h-3 w-3" /> Unverified
                  </Badge>
                )}
              </span>
            }
          />
          <Row
            label="Status"
            value={<span className="capitalize">{user?.status ?? '—'}</span>}
          />
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Venue</CardTitle>
          </CardHeader>
          <CardContent className="divide-y">
            <Row label="Name" value={venue?.name ?? '—'} />
            <Row
              label="Type"
              value={<span className="capitalize">{venue?.type ?? '—'}</span>}
            />
            <Row label="Slug" value={venue?.slug ?? '—'} />
          </CardContent>
        </Card>

        {user && !user.email_verified && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Verify your email</CardTitle>
              <CardDescription>
                Confirm your address so you don't miss important account emails.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Separator className="mb-4" />
              <Button onClick={resend} disabled={sendVerify.isPending}>
                {sendVerify.isPending ? 'Sending…' : 'Resend verification email'}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
