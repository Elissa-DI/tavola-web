import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, Building2, KeyRound, LogIn, Mail, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp'
import { getApiErrorMessage, isCaptchaRequired, statusOf } from '@/lib/api-error'
import { IconInput, PasswordInput } from '@/features/auth/components/auth-input'
import { DevCaptcha } from '@/features/auth/components/dev-captcha'
import { OAuthButtons } from '@/features/auth/components/oauth-buttons'
import {
  useFinalizeAuth,
  useLogin,
  useMfaVerify,
} from '@/features/auth/hooks/use-auth'
import {
  loginSchema,
  mfaChallengeSchema,
  type LoginFormValues,
  type MfaChallengeValues,
} from '@/features/auth/schemas/auth.schema'

type Step = 'credentials' | 'mfa'

export function LoginForm() {
  const [step, setStep] = useState<Step>('credentials')
  const [mfaToken, setMfaToken] = useState<string | null>(null)
  const [showCaptcha, setShowCaptcha] = useState(false)
  const [useRecoveryCode, setUseRecoveryCode] = useState(false)

  const login = useLogin()
  const mfaVerify = useMfaVerify()
  const finalize = useFinalizeAuth()

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      venue_slug: '',
      email: '',
      password: '',
      captcha_token: '',
    },
  })

  const mfaForm = useForm<MfaChallengeValues>({
    resolver: zodResolver(mfaChallengeSchema),
    defaultValues: { code: '' },
  })

  const venueSlug = form.watch('venue_slug')
  const captchaToken = form.watch('captcha_token') ?? ''
  const submitting = login.isPending || form.formState.isSubmitting

  const onSubmitCredentials = form.handleSubmit(async (values) => {
    if (showCaptcha && !values.captcha_token) {
      form.setError('captcha_token', {
        message: 'Please complete the captcha to continue',
      })
      return
    }
    try {
      const result = await login.mutateAsync({
        venue_slug: values.venue_slug.trim(),
        email: values.email.trim(),
        password: values.password,
        captcha_token: values.captcha_token || undefined,
      })

      if (result.mfa_required && result.mfa_token) {
        setMfaToken(result.mfa_token)
        setStep('mfa')
        return
      }
      await finalize(result)
      toast.success('Welcome back')
    } catch (err) {
      if (isCaptchaRequired(err)) {
        setShowCaptcha(true)
        toast.message('Extra verification needed', {
          description: 'Please complete the captcha and sign in again.',
        })
        return
      }
      const status = statusOf(err)
      if (status === 429) {
        toast.error(
          getApiErrorMessage(
            err,
            'Account temporarily locked. Try again in a few minutes.',
          ),
        )
        return
      }
      toast.error(getApiErrorMessage(err, 'Could not sign in'))
    }
  })

  const onSubmitMfa = mfaForm.handleSubmit(async (values) => {
    if (!mfaToken) return
    try {
      const result = await mfaVerify.mutateAsync({
        mfa_token: mfaToken,
        code: values.code.trim(),
      })
      await finalize(result)
      toast.success('Welcome back')
    } catch (err) {
      const status = statusOf(err)
      toast.error(
        getApiErrorMessage(
          err,
          status === 401 ? 'That code was invalid or expired' : 'Verification failed',
        ),
      )
      mfaForm.resetField('code')
    }
  })

  const cancelMfa = () => {
    setStep('credentials')
    setMfaToken(null)
    setUseRecoveryCode(false)
    mfaForm.reset()
  }

  // ─── MFA challenge step ──────────────────────────────────────────────────
  if (step === 'mfa') {
    const verifying = mfaVerify.isPending || mfaForm.formState.isSubmitting
    return (
      <Form {...mfaForm}>
        <form onSubmit={onSubmitMfa} className="space-y-5">
          <p className="text-sm text-muted-foreground">
            {useRecoveryCode
              ? 'Enter one of your saved recovery codes.'
              : 'Enter the 6-digit code from your authenticator app.'}
          </p>

          <FormField
            control={mfaForm.control}
            name="code"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{useRecoveryCode ? 'Recovery code' : 'Verification code'}</FormLabel>
                <FormControl>
                  {useRecoveryCode ? (
                    <IconInput
                      icon={KeyRound}
                      autoComplete="one-time-code"
                      placeholder="e.g. abcd-1234"
                      {...field}
                    />
                  ) : (
                    <InputOTP
                      maxLength={6}
                      value={field.value}
                      onChange={field.onChange}
                      containerClassName="justify-center"
                      autoFocus
                    >
                      <InputOTPGroup>
                        {Array.from({ length: 6 }).map((_, i) => (
                          <InputOTPSlot key={i} index={i} className="h-12 w-12 text-base" />
                        ))}
                      </InputOTPGroup>
                    </InputOTP>
                  )}
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" size="lg" className="h-12 w-full" disabled={verifying}>
            <ShieldCheck />
            {verifying ? 'Verifying…' : 'Verify'}
          </Button>

          <div className="flex items-center justify-between text-sm">
            <button
              type="button"
              className="text-primary underline-offset-4 hover:underline"
              onClick={() => {
                setUseRecoveryCode((v) => !v)
                mfaForm.resetField('code')
              }}
            >
              {useRecoveryCode ? 'Use authenticator code' : 'Use a recovery code'}
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1 text-muted-foreground underline-offset-4 hover:underline"
              onClick={cancelMfa}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to sign in
            </button>
          </div>
        </form>
      </Form>
    )
  }

  // ─── Credentials step ──────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      <Form {...form}>
        <form onSubmit={onSubmitCredentials} className="space-y-5" noValidate>
          <FormField
            control={form.control}
            name="venue_slug"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Venue</FormLabel>
                <FormControl>
                  <IconInput
                    icon={Building2}
                    placeholder="your-venue"
                    autoComplete="organization"
                    autoCapitalize="none"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <IconInput
                    icon={Mail}
                    type="email"
                    placeholder="you@venue.com"
                    autoComplete="email"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between">
                  <FormLabel>Password</FormLabel>
                  <Link
                    to="/forgot-password"
                    className="text-xs text-muted-foreground underline-offset-4 hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <FormControl>
                  <PasswordInput
                    placeholder="Your password"
                    autoComplete="current-password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {showCaptcha && (
            <FormField
              control={form.control}
              name="captcha_token"
              render={() => (
                <FormItem>
                  <FormControl>
                    <DevCaptcha
                      value={captchaToken}
                      onChange={(token) => {
                        form.setValue('captcha_token', token, {
                          shouldValidate: false,
                        })
                        form.clearErrors('captcha_token')
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <Button type="submit" size="lg" className="h-12 w-full" disabled={submitting}>
            <LogIn />
            {submitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </Form>

      <OAuthButtons
        venueSlug={venueSlug}
        onMfaRequired={(token) => {
          setMfaToken(token)
          setStep('mfa')
        }}
      />
    </div>
  )
}
