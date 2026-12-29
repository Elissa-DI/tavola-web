import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from '@tanstack/react-router'
import { KeyRound, Send } from 'lucide-react'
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
import { getApiErrorMessage, statusOf } from '@/lib/api-error'
import { PasswordInput } from '@/features/auth/components/auth-input'
import { PasswordChecklist } from '@/features/auth/components/password-checklist'
import { useResetPassword } from '@/features/auth/hooks/use-auth'
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from '@/features/auth/schemas/auth.schema'

/**
 * Shared by /reset-password and /set-password — identical mechanism (POST
 * /auth/reset-password with the URL token), only the copy differs via `mode`.
 */
export function ResetPasswordForm({
  token,
  mode = 'reset',
}: {
  token?: string
  mode?: 'reset' | 'set'
}) {
  const navigate = useNavigate()
  const reset = useResetPassword()

  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { new_password: '', confirm_password: '' },
  })
  const newPassword = form.watch('new_password')

  // No token in the URL — the link is malformed or has expired.
  if (!token) {
    return (
      <div className="space-y-5">
        <p className="text-sm text-muted-foreground">
          This link is missing its token or is no longer valid. Request a fresh
          link to continue.
        </p>
        <Button asChild variant="outline" size="lg" className="h-12 w-full">
          <Link to="/forgot-password">
            <Send /> Request a new link
          </Link>
        </Button>
      </div>
    )
  }

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await reset.mutateAsync({ token, new_password: values.new_password })
      toast.success(
        mode === 'set' ? 'Password set — you can sign in now' : 'Password updated',
      )
      await navigate({ to: '/sign-in' })
    } catch (err) {
      const status = statusOf(err)
      toast.error(
        status === 401 || status === 404
          ? 'This link has expired or was already used. Request a new one.'
          : getApiErrorMessage(err, 'Could not update your password'),
      )
    }
  })

  const cta = mode === 'set' ? 'Set password' : 'Reset password'

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        <FormField
          control={form.control}
          name="new_password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>New password</FormLabel>
              <FormControl>
                <PasswordInput
                  autoComplete="new-password"
                  placeholder="At least 12 characters"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <PasswordChecklist value={newPassword} />

        <FormField
          control={form.control}
          name="confirm_password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Confirm password</FormLabel>
              <FormControl>
                <PasswordInput
                  autoComplete="new-password"
                  placeholder="Type it again"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" size="lg" className="h-12 w-full" disabled={reset.isPending}>
          <KeyRound />
          {reset.isPending ? 'Saving…' : cta}
        </Button>
      </form>
    </Form>
  )
}
