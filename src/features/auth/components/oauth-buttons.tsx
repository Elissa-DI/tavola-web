import { toast } from 'sonner'

import { hasAppleOAuth, hasGoogleOAuth } from '@/config/env'
import { AppleButton, GoogleButton } from '@/features/auth/components/provider-buttons'
import { useFinalizeAuth, useOAuthSignIn } from '@/features/auth/hooks/use-auth'
import type { OAuthProvider } from '@/features/auth/interfaces'
import { getApiErrorMessage, statusOf } from '@/lib/api-error'

/** Google / Apple sign-in. Renders nothing when neither is configured. */
export function OAuthButtons({
  venueSlug,
  onMfaRequired,
}: {
  venueSlug: string
  /** The account has two-factor on: continue with this challenge token. */
  onMfaRequired: (mfaToken: string) => void
}) {
  const signIn = useOAuthSignIn()
  const finalize = useFinalizeAuth()

  if (!hasGoogleOAuth() && !hasAppleOAuth()) return null

  const handleToken = async (provider: OAuthProvider, idToken: string) => {
    if (!venueSlug.trim()) {
      toast.error('Enter your venue first')
      return
    }
    try {
      const result = await signIn.mutateAsync({
        venue_slug: venueSlug.trim(),
        provider,
        id_token: idToken,
      })
      if (result.mfa_required && result.mfa_token) {
        onMfaRequired(result.mfa_token)
        return
      }
      await finalize(result)
      toast.success('Welcome back')
    } catch (err) {
      toast.error(
        statusOf(err) === 401
          ? 'No account at this venue matches that sign-in'
          : getApiErrorMessage(err, 'Sign-in failed'),
      )
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>
      {hasGoogleOAuth() && (
        <GoogleButton onToken={(token) => void handleToken('google', token)} />
      )}
      {hasAppleOAuth() && (
        <AppleButton
          disabled={signIn.isPending}
          onToken={(token) => void handleToken('apple', token)}
        />
      )}
    </div>
  )
}
