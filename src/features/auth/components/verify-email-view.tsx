import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getApiErrorMessage } from '@/lib/api-error'
import { useConfirmVerifyEmail } from '@/features/auth/hooks/use-auth'

type Status = 'verifying' | 'success' | 'error' | 'missing'

/**
 * Public email-verification view. Consumes the ?token= on mount and reports
 * success or failure. The authenticated "resend" action lives on the
 * Profile page, so this screen only confirms.
 */
export function VerifyEmailView({ token }: { token?: string }) {
  const confirm = useConfirmVerifyEmail()
  const [status, setStatus] = useState<Status>(token ? 'verifying' : 'missing')
  const [message, setMessage] = useState<string>('')
  const ran = useRef(false)

  useEffect(() => {
    if (!token || ran.current) return
    ran.current = true
    confirm
      .mutateAsync(token)
      .then(() => setStatus('success'))
      .catch((err) => {
        setStatus('error')
        setMessage(
          getApiErrorMessage(err, 'This verification link is invalid or has expired.'),
        )
      })
  }, [token, confirm])

  if (status === 'verifying') {
    return (
      <div className="space-y-4" role="status">
        <Skeleton className="mx-auto h-12 w-12 rounded-full" />
        <p className="text-center text-sm text-muted-foreground">Verifying your email…</p>
        <Skeleton className="h-10 w-full" />
      </div>
    )
  }

  if (status === 'success') {
    return (
      <div className="space-y-4 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <p className="text-sm text-muted-foreground">
          Your email address is verified. You're all set.
        </p>
        <Button asChild className="w-full">
          <Link to="/sign-in">Continue to sign in</Link>
        </Button>
      </div>
    )
  }

  // error | missing
  return (
    <div className="space-y-4 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <XCircle className="h-6 w-6" />
      </div>
      <p className="text-sm text-muted-foreground">
        {status === 'missing'
          ? 'This link is missing its verification token.'
          : message}
      </p>
      <p className="text-xs text-muted-foreground">
        Signed in? You can send a new link from your profile.
      </p>
      <Button asChild variant="outline" className="w-full">
        <Link to="/sign-in">Back to sign in</Link>
      </Button>
    </div>
  )
}
