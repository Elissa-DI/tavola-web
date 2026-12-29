import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { ArrowLeft, Building2, Mail, MailCheck, Send } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { getApiErrorMessage } from '@/lib/api-error'
import { IconInput } from '@/features/auth/components/auth-input'
import { useForgotPassword } from '@/features/auth/hooks/use-auth'
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from '@/features/auth/schemas/auth.schema'
import { toast } from 'sonner'

export function ForgotPasswordForm() {
  const [submitted, setSubmitted] = useState(false)
  const forgot = useForgotPassword()

  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { venue_slug: '', email: '' },
  })

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await forgot.mutateAsync({
        venue_slug: values.venue_slug.trim(),
        email: values.email.trim(),
      })
      // Always neutral — the endpoint never reveals whether the account exists.
      setSubmitted(true)
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not send the reset link'))
    }
  })

  if (submitted) {
    return (
      <div className="space-y-5" role="status">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <MailCheck className="h-6 w-6" />
        </div>
        <p className="text-sm text-muted-foreground">
          If an account exists for that venue and email, we've sent a link to
          reset your password. It may take a minute to arrive — check your spam
          folder too.
        </p>
        <Button asChild variant="outline" size="lg" className="h-12 w-full">
          <Link to="/sign-in">
            <ArrowLeft /> Back to sign in
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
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
        <Button type="submit" size="lg" className="h-12 w-full" disabled={forgot.isPending}>
          <Send />
          {forgot.isPending ? 'Sending…' : 'Send reset link'}
        </Button>
      </form>
    </Form>
  )
}
