import { zodResolver } from '@hookform/resolvers/zod'
import { Mail, Send } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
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
import { IconInput, PasswordInput } from '@/features/auth/components/auth-input'
import { useRequestEmailChange } from '@/features/auth/hooks/use-auth'
import { accountErrorCode } from '@/features/auth/lib/account-errors'
import { changeEmailSchema, type ChangeEmailValues } from '@/features/auth/schemas/auth.schema'
import { getApiErrorMessage, statusOf } from '@/lib/api-error'

export function ChangeEmailDialog({
  currentEmail,
  open,
  onOpenChange,
}: {
  currentEmail: string
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const request = useRequestEmailChange()
  const form = useForm<ChangeEmailValues>({
    resolver: zodResolver(changeEmailSchema),
    defaultValues: { new_email: '', password: '' },
  })

  useEffect(() => {
    if (open) form.reset({ new_email: '', password: '' })
  }, [open, form])

  const onSubmit = form.handleSubmit(async (values) => {
    if (values.new_email.toLowerCase() === currentEmail.toLowerCase()) {
      form.setError('new_email', { message: 'That is already your address' })
      return
    }
    try {
      await request.mutateAsync(values)
      toast.success(`We sent a confirmation link to ${values.new_email}`)
      onOpenChange(false)
    } catch (err) {
      if (accountErrorCode(err) === 'wrong_password') {
        form.setError('password', { message: 'That password is incorrect' }, { shouldFocus: true })
      } else if (statusOf(err) === 409) {
        form.setError('new_email', { message: getApiErrorMessage(err, 'That address is taken') })
      } else {
        toast.error(getApiErrorMessage(err, 'Could not change your email'))
      }
    }
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Change your email</DialogTitle>
          <DialogDescription>
            We email a link to the new address. You keep signing in with{' '}
            <span className="break-all font-medium text-foreground">{currentEmail}</span> until you
            open it.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <FormField
              control={form.control}
              name="new_email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New email</FormLabel>
                  <FormControl>
                    <IconInput
                      icon={Mail}
                      type="email"
                      autoComplete="email"
                      placeholder="you@venue.com"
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
                  <FormLabel>Password</FormLabel>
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
            <DialogFooter className='gap-2 sm:gap-0'>
              <Button
                type="button"
                variant="outline"
                disabled={request.isPending}
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={request.isPending}>
                <Send /> {request.isPending ? 'Sending…' : 'Send confirmation link'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
