import { zodResolver } from '@hookform/resolvers/zod'
import { QRCodeSVG } from 'qrcode.react'
import { useState } from 'react'
import { useForm, type UseFormReturn } from 'react-hook-form'
import { Copy, KeyRound, ShieldCheck, ShieldOff } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { getApiErrorMessage, statusOf } from '@/lib/api-error'
import { PasswordInput } from '@/features/auth/components/auth-input'
import {
  useMfaConfirm,
  useMfaDisable,
  useMfaSetup,
  useMfaStatus,
  useRegenerateRecoveryCodes,
} from '@/features/auth/hooks/use-auth'
import { accountErrorCode } from '@/features/auth/lib/account-errors'
import {
  mfaCodeSchema,
  passwordConfirmSchema,
  type MfaCodeValues,
  type PasswordConfirmValues,
} from '@/features/auth/schemas/auth.schema'
import type { MFASetupResult } from '@/features/auth/interfaces'

async function copy(text: string, what: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.success(`${what} copied`)
  } catch {
    toast.error('Copy failed — select and copy manually')
  }
}

/** A wrong password belongs under the field; anything else is a toast. */
function showPasswordError(
  form: UseFormReturn<PasswordConfirmValues>,
  err: unknown,
  fallback: string,
) {
  if (accountErrorCode(err) === 'wrong_password') {
    form.setError('password', { message: 'That password is incorrect' }, { shouldFocus: true })
    return
  }
  toast.error(getApiErrorMessage(err, fallback))
}

export function MfaSection() {
  const status = useMfaStatus()
  const setup = useMfaSetup()
  const confirm = useMfaConfirm()
  const disable = useMfaDisable()
  const regenerate = useRegenerateRecoveryCodes()

  const [setupData, setSetupData] = useState<MFASetupResult | null>(null)
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null)
  const [disableOpen, setDisableOpen] = useState(false)
  const [regenOpen, setRegenOpen] = useState(false)

  const codeForm = useForm<MfaCodeValues>({
    resolver: zodResolver(mfaCodeSchema),
    defaultValues: { code: '' },
  })
  const disableForm = useForm<PasswordConfirmValues>({
    resolver: zodResolver(passwordConfirmSchema),
    defaultValues: { password: '' },
  })
  const regenForm = useForm<PasswordConfirmValues>({
    resolver: zodResolver(passwordConfirmSchema),
    defaultValues: { password: '' },
  })

  const beginSetup = async () => {
    try {
      const data = await setup.mutateAsync()
      setSetupData(data)
      codeForm.reset({ code: '' })
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not start MFA setup'))
    }
  }

  const onConfirm = codeForm.handleSubmit(async (values) => {
    try {
      const result = await confirm.mutateAsync(values.code)
      setSetupData(null)
      setRecoveryCodes(result.recovery_codes)
      toast.success('Two-factor authentication enabled')
    } catch (err) {
      const s = statusOf(err)
      toast.error(
        getApiErrorMessage(
          err,
          s === 401 || s === 422 ? 'That code was incorrect' : 'Could not confirm MFA',
        ),
      )
      codeForm.resetField('code')
    }
  })

  const onDisable = disableForm.handleSubmit(async (values) => {
    try {
      await disable.mutateAsync(values.password)
      setDisableOpen(false)
      disableForm.reset()
      toast.success('Two-factor authentication disabled')
    } catch (err) {
      showPasswordError(disableForm, err, 'Could not disable MFA')
    }
  })

  const onRegenerate = regenForm.handleSubmit(async (values) => {
    try {
      const result = await regenerate.mutateAsync(values.password)
      setRegenOpen(false)
      regenForm.reset()
      setRecoveryCodes(result.recovery_codes)
      toast.success('New recovery codes generated')
    } catch (err) {
      showPasswordError(regenForm, err, 'Could not regenerate recovery codes')
    }
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <ShieldCheck className="h-4 w-4 text-primary" />
          Two-factor authentication
        </CardTitle>
        <CardDescription>
          Add an authenticator app (TOTP) for a second layer of security at sign
          in.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {status.isLoading && <Skeleton className="h-10 w-full" />}
        {status.isError && (
          <p className="text-sm text-destructive">
            {getApiErrorMessage(status.error, 'Could not load MFA status')}
          </p>
        )}

        {/* Enabled state */}
        {status.data?.enabled && !setupData && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              MFA is <span className="font-medium text-foreground">on</span>.{' '}
              {status.data.recovery_remaining} recovery code
              {status.data.recovery_remaining === 1 ? '' : 's'} remaining.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setRegenOpen(true)}>
                <KeyRound className="mr-2 h-4 w-4" /> Regenerate recovery codes
              </Button>
              <Button variant="destructive" onClick={() => setDisableOpen(true)}>
                <ShieldOff className="mr-2 h-4 w-4" /> Disable MFA
              </Button>
            </div>
          </div>
        )}

        {/* Disabled, no active setup */}
        {status.data && !status.data.enabled && !setupData && (
          <Button onClick={beginSetup} disabled={setup.isPending}>
            <ShieldCheck className="h-4 w-4" />
            {setup.isPending ? 'Preparing…' : 'Enable two-factor authentication'}
          </Button>
        )}

        {/* Active setup — show secret + confirm */}
        {setupData && (
          <div className="space-y-4">
            <div className="space-y-2 rounded-md border bg-muted/40 p-4">
              <p className="text-sm font-medium">
                1. Add this account to your authenticator app
              </p>
              <p className="text-xs text-muted-foreground">
                Scan the code with your authenticator app, or enter the key
                manually. Keep it private.
              </p>
              {/* Always dark-on-white: inverted codes don't scan reliably. */}
              <QRCodeSVG
                value={setupData.otpauth_url}
                size={176}
                marginSize={2}
                title="Authenticator setup code"
                className="rounded-lg"
              />
              <div className="space-y-1">
                <Label className="text-xs">Setup URL (otpauth)</Label>
                <div className="flex items-center gap-2">
                  <code className="min-w-0 flex-1 truncate rounded bg-background px-2 py-1 text-xs">
                    {setupData.otpauth_url}
                  </code>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Copy setup URL"
                    onClick={() => void copy(setupData.otpauth_url, 'Setup URL')}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Secret key (base32)</Label>
                <div className="flex items-center gap-2">
                  <code className="min-w-0 flex-1 truncate rounded bg-background px-2 py-1 font-mono text-xs tracking-wider">
                    {setupData.secret}
                  </code>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Copy secret key"
                    onClick={() => void copy(setupData.secret, 'Secret')}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            <Form {...codeForm}>
              <form onSubmit={onConfirm} className="space-y-3">
                <FormField
                  control={codeForm.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>2. Enter the 6-digit code to confirm</FormLabel>
                      <FormControl>
                        <InputOTP
                          maxLength={6}
                          value={field.value}
                          onChange={field.onChange}
                        >
                          <InputOTPGroup>
                            {Array.from({ length: 6 }).map((_, i) => (
                              <InputOTPSlot key={i} index={i} />
                            ))}
                          </InputOTPGroup>
                        </InputOTP>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex gap-2">
                  <Button type="submit" disabled={confirm.isPending}>
                    {confirm.isPending ? 'Confirming…' : 'Confirm & enable'}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setSetupData(null)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        )}
      </CardContent>

      {/* Recovery codes — shown exactly once */}
      <Dialog
        open={recoveryCodes !== null}
        onOpenChange={(open) => {
          if (!open) setRecoveryCodes(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save your recovery codes</DialogTitle>
            <DialogDescription>
              Store these somewhere safe. Each can be used once if you lose your
              authenticator. They won't be shown again.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-2 rounded-md border bg-muted/40 p-4 font-mono text-sm">
            {recoveryCodes?.map((c) => (
              <span key={c} className="select-all">
                {c}
              </span>
            ))}
          </div>
          <DialogFooter className='gap-2 sm:gap-0'>
            <Button
              variant="outline"
              onClick={() =>
                void copy((recoveryCodes ?? []).join('\n'), 'Recovery codes')
              }
            >
              <Copy className="mr-2 h-4 w-4" /> Copy all
            </Button>
            <Button onClick={() => setRecoveryCodes(null)}>
              I've saved them
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Disable MFA — re-auth */}
      <Dialog
        open={disableOpen}
        onOpenChange={(open) => {
          setDisableOpen(open)
          if (!open) disableForm.reset()
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Disable two-factor authentication</DialogTitle>
            <DialogDescription>
              Confirm your password to turn MFA off. Your account will be less
              protected.
            </DialogDescription>
          </DialogHeader>
          <Form {...disableForm}>
            <form onSubmit={onDisable} className="space-y-4">
              <FormField
                control={disableForm.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <PasswordInput
                        autoComplete="current-password"
                        placeholder="Your password"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter className='gap-2 sm:gap-0'>
                <Button
                  type="submit"
                  variant="destructive"
                  disabled={disable.isPending}
                >
                  <ShieldOff className="h-4 w-4" />
                  {disable.isPending ? 'Disabling…' : 'Disable MFA'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Regenerate recovery codes — re-auth */}
      <Dialog
        open={regenOpen}
        onOpenChange={(open) => {
          setRegenOpen(open)
          if (!open) regenForm.reset()
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Regenerate recovery codes</DialogTitle>
            <DialogDescription>
              Confirm your password. Your existing recovery codes stop working
              immediately.
            </DialogDescription>
          </DialogHeader>
          <Form {...regenForm}>
            <form onSubmit={onRegenerate} className="space-y-4">
              <FormField
                control={regenForm.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <PasswordInput
                        autoComplete="current-password"
                        placeholder="Your password"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter className='gap-2 sm:gap-0'>
                <Button type="submit" disabled={regenerate.isPending}>
                  <KeyRound className="h-4 w-4" />
                  {regenerate.isPending ? 'Generating…' : 'Regenerate'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
