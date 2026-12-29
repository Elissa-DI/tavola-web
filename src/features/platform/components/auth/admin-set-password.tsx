import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from '@tanstack/react-router'
import { ArrowLeft, KeyRound } from 'lucide-react'
import { useForm } from 'react-hook-form'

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
  resetPasswordSchema,
  type ResetPasswordValues,
} from '@/features/auth/schemas/auth.schema'
import { useSetAdminPassword } from '@/features/platform/hooks/use-console'
import { run } from '@/features/platform/lib/run'

/** Opened from the email an invited admin receives. */
export function AdminSetPassword({ token }: { token: string | undefined }) {
  const navigate = useNavigate()
  const setPassword = useSetAdminPassword()
  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { new_password: '', confirm_password: '' },
  })

  const onSubmit = form.handleSubmit(async ({ new_password }) => {
    if (!token) return
    const ok = await run(
      setPassword.mutateAsync({ token, new_password }),
      'Password set. You can sign in now.',
      'Could not set your password',
    )
    if (ok) await navigate({ to: '/admin/login' })
  })

  return (
    <AuthLayout
      plane="platform"
      title="Choose your password"
      description={
        token
          ? 'Set a password for the platform console, then sign in with it.'
          : 'This link is incomplete. Open it again from the email, or ask another admin for a new one.'
      }
      footer={
        <Button asChild variant="link">
          <Link to="/admin/login">
            <ArrowLeft /> Back to sign in
          </Link>
        </Button>
      }
    >
      {token && (
        <Form {...form}>
          <form onSubmit={onSubmit} className="space-y-5" noValidate>
            {(
              [
                ['new_password', 'New password', 'At least 12 characters'],
                ['confirm_password', 'Confirm password', 'Type it again'],
              ] as const
            ).map(([name, label, placeholder]) => (
              <FormField
                key={name}
                control={form.control}
                name={name}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{label}</FormLabel>
                    <FormControl>
                      <PasswordInput
                        autoComplete="new-password"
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
            <Button
              type="submit"
              size="lg"
              className="h-12 w-full"
              disabled={setPassword.isPending}
            >
              <KeyRound /> {setPassword.isPending ? 'Saving…' : 'Set password'}
            </Button>
          </form>
        </Form>
      )}
    </AuthLayout>
  )
}
