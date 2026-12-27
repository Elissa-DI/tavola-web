import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { Clock, LogIn } from 'lucide-react'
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
import { Input } from '@/components/ui/input'
import {
  useForgetPlatformData,
  usePlatformLogin,
} from '@/features/platform/hooks/use-platform-auth'
import {
  platformLoginSchema,
  type PlatformLoginValues,
} from '@/features/platform/schemas/platform.schema'
import { getApiErrorMessage } from '@/lib/api-error'
import { useAppSelector } from '@/store/store.hooks'
import { ConsoleGate } from './console-gate'

export function AdminLogin() {
  useForgetPlatformData()
  const login = usePlatformLogin()
  const expired = useAppSelector((s) => s.platform.sessionExpired)

  const form = useForm<PlatformLoginValues>({
    resolver: zodResolver(platformLoginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      // The admin route moves on by itself once the session is stored.
      await login.mutateAsync(values)
    } catch (err) {
      form.resetField('password')
      toast.error(getApiErrorMessage(err, 'Could not sign in'))
    }
  })

  return (
    <ConsoleGate
      title="Sign in to the platform console"
      description="Manage venues, packages and subscriptions across Tavola."
      footer={
        <>
          Signing in to a venue?{' '}
          <Link
            to="/sign-in"
            className="rounded-sm font-medium text-champagne underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-champagne"
          >
            Go to the venue sign-in
          </Link>
        </>
      }
    >
      {expired && (
        <p
          role="status"
          className="mb-4 flex items-start gap-2 rounded-md bg-muted px-3 py-2.5 text-sm"
        >
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
          Your session has ended. Sign in again to continue.
        </p>
      )}
      <Form {...form}>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Work email</FormLabel>
                <FormControl>
                  <Input type="email" autoComplete="username" autoFocus {...field} />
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
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input type="password" autoComplete="current-password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full" disabled={login.isPending}>
            <LogIn /> {login.isPending ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </Form>
    </ConsoleGate>
  )
}
