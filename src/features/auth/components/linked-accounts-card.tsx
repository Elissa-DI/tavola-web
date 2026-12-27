import { format } from 'date-fns'
import { Apple, Link2, Mail, Unlink } from 'lucide-react'
import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { hasAppleOAuth, hasGoogleOAuth } from '@/config/env'
import { AppleButton, GoogleButton } from '@/features/auth/components/provider-buttons'
import {
  useLinkIdentity,
  useLinkedIdentities,
  useUnlinkIdentity,
} from '@/features/auth/hooks/use-auth'
import type { OAuthProvider } from '@/features/auth/interfaces'
import { getApiErrorMessage } from '@/lib/api-error'

const LABEL: Record<OAuthProvider, string> = { google: 'Google', apple: 'Apple' }

/** Connect or disconnect Google / Apple. Hidden when neither is configured. */
export function LinkedAccountsCard() {
  const enabled = hasGoogleOAuth() || hasAppleOAuth()
  const { data, isLoading, isError, error, refetch } = useLinkedIdentities(enabled)
  const link = useLinkIdentity()
  const unlink = useUnlinkIdentity()
  const confirm = useConfirm()

  if (!enabled) return null

  const linked = data ?? []
  const isLinked = (provider: OAuthProvider) => linked.some((i) => i.provider === provider)

  const handleLink = async (provider: OAuthProvider, idToken: string) => {
    try {
      await link.mutateAsync({ provider, id_token: idToken })
      toast.success(`${LABEL[provider]} connected`)
    } catch (err) {
      toast.error(getApiErrorMessage(err, `Could not connect ${LABEL[provider]}`))
    }
  }

  const handleUnlink = async (provider: OAuthProvider) => {
    const ok = await confirm({
      title: `Disconnect ${LABEL[provider]}?`,
      description: `You will no longer be able to sign in with ${LABEL[provider]}. Your password keeps working.`,
      confirmLabel: 'Disconnect',
      tone: 'destructive',
    })
    if (!ok) return
    try {
      await unlink.mutateAsync(provider)
      toast.success(`${LABEL[provider]} disconnected`)
    } catch (err) {
      toast.error(getApiErrorMessage(err, `Could not disconnect ${LABEL[provider]}`))
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Link2 className="h-4 w-4 text-primary" />
          Connected accounts
        </CardTitle>
        <CardDescription>Sign in with an account you already use.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <Skeleton className="h-14 w-full" />
        ) : isError ? (
          <div className="flex flex-wrap items-center gap-3 text-sm text-destructive">
            {getApiErrorMessage(error, 'Could not load your connected accounts')}
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              Try again
            </Button>
          </div>
        ) : (
          <>
            {linked.map((identity) => (
              <div
                key={identity.id}
                className="flex items-center gap-3 rounded-lg border p-3 text-sm"
              >
                {identity.provider === 'apple' ? (
                  <Apple className="h-5 w-5" />
                ) : (
                  <Mail className="h-5 w-5" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{LABEL[identity.provider]}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {identity.email} · connected {format(new Date(identity.created_at), 'PP')}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={unlink.isPending}
                  onClick={() => void handleUnlink(identity.provider)}
                >
                  <Unlink className="h-4 w-4" /> Disconnect
                </Button>
              </div>
            ))}
            <div className="max-w-sm space-y-3">
              {hasGoogleOAuth() && !isLinked('google') && (
                <GoogleButton onToken={(token) => void handleLink('google', token)} />
              )}
              {hasAppleOAuth() && !isLinked('apple') && (
                <AppleButton
                  disabled={link.isPending}
                  onToken={(token) => void handleLink('apple', token)}
                />
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
