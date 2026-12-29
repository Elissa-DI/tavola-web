import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, KeyRound, LogOut } from 'lucide-react'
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
import { AuthLayout } from '@/features/auth/components/auth-layout'
import { PasswordChecklist } from '@/features/auth/components/password-checklist'
import {
  changePasswordSchema,
  type ChangePasswordValues,
} from '@/features/auth/schemas/auth.schema'
import {
  useChangePlatformPassword,
  usePlatformSignOut,
} from '@/features/platform/hooks/use-platform-auth'
import { getApiErrorMessage, statusOf } from '@/lib/api-error'
import { useAppSelector } from '@/store/store.hooks'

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

export function AdminChangePassword() {
  const mustChange = useAppSelector((s) => s.platform.mustChangePassword)
  const change = useChangePlatformPassword()
  const signOut = usePlatformSignOut()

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
    <AuthLayout
      plane="platform"
      title={mustChange ? 'Choose your own password' : 'Change your password'}
      description={
        mustChange
          ? 'You signed in with a temporary password. Replace it to open the console. You will sign in again afterwards.'
          : 'This signs you out on every device, including this one.'
      }
      footer={
        mustChange ? (
          <Button
            variant="link"
            disabled={signOut.isPending}
            onClick={() => signOut.mutate()}
          >
            <LogOut /> Sign out
          </Button>
        ) : (
          <Button asChild variant="link">
            <Link to="/admin">
              <ArrowLeft /> Back to the console
            </Link>
          </Button>
        )
      }
    >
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
    </AuthLayout>
  )
}
