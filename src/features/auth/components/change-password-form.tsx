import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { KeyRound } from 'lucide-react'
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
import { getAccessToken, refreshSession } from '@/config/axios.config'
import { getApiErrorMessage } from '@/lib/api-error'
import { PasswordInput } from '@/features/auth/components/auth-input'
import { PasswordChecklist } from '@/features/auth/components/password-checklist'
import { useChangePassword } from '@/features/auth/hooks/use-auth'
import { accountErrorCode } from '@/features/auth/lib/account-errors'
import { setMustChangePassword } from '@/features/auth/store/slices/auth.slice'
import {
  changePasswordSchema,
  type ChangePasswordValues,
} from '@/features/auth/schemas/auth.schema'
import { useAppDispatch, useMustChangePassword } from '@/store/store.hooks'

/**
 * Authenticated change-password form. Doubles as the forced change screen: when
 * the account is flagged must_change_password, success clears the flag and
 * sends the user into the app. In Security settings it sits in a dialog, and `onDone` closes that.
 */
export function ChangePasswordForm({ onDone }: { onDone?: () => void }) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const mustChange = useMustChangePassword()
  const change = useChangePassword()

  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      current_password: '',
      new_password: '',
      confirm_password: '',
    },
  })
  const newPassword = form.watch('new_password')

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await change.mutateAsync({
        current_password: values.current_password,
        new_password: values.new_password,
      })
      toast.success('Password updated. Other sessions were signed out.')
      if (mustChange) {
        // The current access token still says "must change password", and the
        // API rejects everything else until it is replaced.
        await refreshSession(getAccessToken())
        dispatch(setMustChangePassword(false))
        await navigate({ to: '/dashboard' })
      } else {
        form.reset()
        onDone?.()
      }
    } catch (err) {
      if (accountErrorCode(err) === 'wrong_password') {
        form.setError(
          'current_password',
          { message: 'That password is incorrect' },
          { shouldFocus: true },
        )
        return
      }
      toast.error(getApiErrorMessage(err, 'Could not update your password'))
    }
  })

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <FormField
          control={form.control}
          name="current_password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Current password</FormLabel>
              <FormControl>
                <PasswordInput
                  autoComplete="current-password"
                  placeholder="Your current password"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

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
              <FormLabel>Confirm new password</FormLabel>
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

        <Button type="submit" disabled={form.formState.isSubmitting}>
          <KeyRound className="h-4 w-4" />
          {form.formState.isSubmitting ? 'Updating…' : 'Update password'}
        </Button>
      </form>
    </Form>
  )
}
