import { Apple } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { renderGoogleButton, requestAppleIdToken } from '@/features/auth/lib/oauth-sdk'
import { getApiErrorMessage } from '@/lib/api-error'

type OnToken = (idToken: string) => void

export function GoogleButton({ onToken }: { onToken: OnToken }) {
  const slot = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)

  // Latest callback, so a re-render doesn't rebuild Google's iframe.
  const onTokenRef = useRef(onToken)
  useEffect(() => {
    onTokenRef.current = onToken
  }, [onToken])

  useEffect(() => {
    if (!slot.current) return
    renderGoogleButton(slot.current, (token) => onTokenRef.current(token)).catch(() =>
      setFailed(true),
    )
  }, [])

  if (failed) {
    return (
      <p className="text-center text-xs text-muted-foreground">
        Google sign-in could not be loaded. Check your connection or ad blocker.
      </p>
    )
  }
  return <div ref={slot} className="flex min-h-10 w-full justify-center" />
}

export function AppleButton({
  onToken,
  disabled,
}: {
  onToken: OnToken
  disabled?: boolean
}) {
  const [pending, setPending] = useState(false)

  const handleClick = async () => {
    setPending(true)
    try {
      const token = await requestAppleIdToken()
      if (token) onToken(token)
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Apple sign-in failed'))
    } finally {
      setPending(false)
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      disabled={disabled || pending}
      onClick={() => void handleClick()}
    >
      <Apple className="h-4 w-4" />
      {pending ? 'Waiting for Apple…' : 'Continue with Apple'}
    </Button>
  )
}
