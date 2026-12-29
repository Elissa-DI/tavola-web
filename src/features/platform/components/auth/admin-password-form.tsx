import { zodResolver } from '@hookform/resolvers/zod'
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
import { PasswordInput } from '@/features/auth/components/auth-input'
import { PasswordChecklist } from '@/features/auth/components/password-checklist'
import {
  changePasswordSchema,
  type ChangePasswordValues,
} from '@/features/auth/schemas/auth.schema'
import { useChangePlatformPassword } from '@/features/platform/hooks/use-platform-auth'
import { getApiErrorMessage, statusOf } from '@/lib/api-error'

const FIELDS = [
  {
    name: 'current_password',
    label: 'Current password',
    autoComplete: 'current-password',
    placeholder: 'Your current password',
  },
  {
    name: 'new_password',
    label: 'New password',
    autoComplete: 'new-password',
    placeholder: 'At least 12 characters',
  },
  {
    name: 'confirm_password',
    label: 'Confirm new password',
    autoComplete: 'new-password',
    placeholder: 'Type it again',
  },
] as const

/** Saving signs the admin out everywhere, so the console leads to the sign-in page. */
export function AdminPasswordForm() {
  const change = useChangePlatformPassword()

  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { current_password: '', new_password: '', confirm_password: '' },
  })

  const onSubmit = form.handleSubmit(async ({ current_password, new_password }) => {
    try {
      await change.mutateAsync({ current_password, new_password })
      toast.success('Password changed. Sign in with your new password.')
    } catch (err) {
      if (statusOf(err) === 422) {
        form.setError(
          'current_password',
          { message: 'That is not your current password' },
          { shouldFocus: true },
        )
        return
      }
      toast.error(getApiErrorMessage(err, 'Could not change your password'))
    }
  })

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        {FIELDS.map(({ name, label, autoComplete, placeholder }) => (
          <FormField
            key={name}
            control={form.control}
            name={name}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{label}</FormLabel>
                <FormControl>
                  <PasswordInput
                    autoComplete={autoComplete}
                    placeholder={placeholder}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
                {name === 'new_password' && <PasswordChecklist value={field.value} />}
              </FormItem>
            )}
          />
        ))}
        <Button type="submit" size="lg" className="h-12 w-full" disabled={change.isPending}>
          <KeyRound /> {change.isPending ? 'Changing…' : 'Change password'}
        </Button>
      </form>
    </Form>
  )
}
