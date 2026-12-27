import { ShieldAlert } from 'lucide-react'

import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'

/**
 * Dev stand-in for a real captcha widget.
 *
 * The backend's captcha gate (see AUTH.md) only requires a *non-empty*
 * `captcha_token` when CAPTCHA_ENABLED=false (development). In production this
 * component is where a Turnstile / reCAPTCHA / hCaptcha widget would mount and
 * emit a provider token; here we emit a fixed non-empty token on confirm so the
 * resubmit succeeds. Clearly labelled so no one mistakes it for a real check.
 */
export function DevCaptcha({
  value,
  onChange,
}: {
  value: string
  onChange: (token: string) => void
}) {
  const checked = value.length > 0
  return (
    <div className="space-y-2 rounded-md border border-dashed border-champagne bg-champagne/20 p-3">
      <div className="flex items-start gap-2">
        <Checkbox
          id="dev-captcha"
          checked={checked}
          onCheckedChange={(next) =>
            onChange(next === true ? 'dev-captcha-verified' : '')
          }
          aria-describedby="dev-captcha-hint"
        />
        <div className="space-y-1">
          <Label htmlFor="dev-captcha" className="cursor-pointer">
            I'm not a robot
          </Label>
          <p
            id="dev-captcha-hint"
            className="flex items-center gap-1 text-xs text-muted-foreground"
          >
            <ShieldAlert className="h-3 w-3" />
            Development captcha — a real widget replaces this in production.
          </p>
        </div>
      </div>
    </div>
  )
}
