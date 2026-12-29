import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { KeyRound, ShieldCheck, Trash2, TriangleAlert, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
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
import { clearSession } from '@/config/axios.config'
import { IconInput, PasswordInput } from '@/features/auth/components/auth-input'
import { useDeleteAccount, useSendPasswordSetup } from '@/features/auth/hooks/use-auth'
import type { AccountProfile } from '@/features/auth/interfaces'
import { accountErrorCode } from '@/features/auth/lib/account-errors'
import {
  deleteAccountSchema,
  type DeleteAccountValues,
} from '@/features/auth/schemas/auth.schema'
import { getApiErrorMessage } from '@/lib/api-error'

/** Danger zone: delete your own account after proving it is you. */
export function DeleteAccountCard({ profile }: { profile: AccountProfile }) {
  const [open, setOpen] = useState(false)
  const setup = useSendPasswordSetup()

  const sendSetup = () =>
    setup.mutate(undefined, {
      onSuccess: () => toast.success(`We sent a link to ${profile.user.email}`),
      onError: (err) => toast.error(getApiErrorMessage(err, 'Could not send the link')),
    })

  return (
    <Card className="border-destructive/40">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <TriangleAlert className="h-4 w-4 text-destructive" /> Danger zone
        </CardTitle>
        <CardDescription>
          Deleting your account signs you out everywhere and ends your access to {profile.venue.name}
          . Orders and invoices you worked on stay in the venue's records.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {profile.is_last_owner ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-prose text-sm text-muted-foreground">
              You are the only owner here. Make someone else an owner first, so the venue is never
              left without one.
            </p>
            <Button asChild variant="outline" className="shrink-0">
              <Link to="/staff">
                <Users /> Choose another owner
              </Link>
            </Button>
          </div>
        ) : !profile.has_password ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-prose text-sm text-muted-foreground">
              We ask for your password before deleting an account, and yours has none yet because
              you sign in with Google or Apple. Set one, then come back here.
            </p>
            <Button
              variant="outline"
              className="shrink-0"
              disabled={setup.isPending}
              onClick={sendSetup}
            >
              <KeyRound /> {setup.isPending ? 'Sending…' : 'Email me a link to set one'}
            </Button>
          </div>
        ) : (
          <Button variant="destructive" onClick={() => setOpen(true)}>
            <Trash2 /> Delete my account
          </Button>
        )}
      </CardContent>
      <DeleteAccountDialog profile={profile} open={open} onOpenChange={setOpen} />
    </Card>
  )
}

function DeleteAccountDialog({
  profile,
  open,
  onOpenChange,
}: {
  profile: AccountProfile
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const remove = useDeleteAccount()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  // Two-factor may have been turned on elsewhere since the profile was loaded.
  const [needsCode, setNeedsCode] = useState(profile.user.mfa_enabled)

  const form = useForm<DeleteAccountValues>({
    resolver: zodResolver(deleteAccountSchema),
    defaultValues: { password: '', code: '' },
  })

  useEffect(() => {
    if (!open) return
    form.reset({ password: '', code: '' })
    setNeedsCode(profile.user.mfa_enabled)
  }, [open, form, profile.user.mfa_enabled])

  const onSubmit = form.handleSubmit(async ({ password, code }) => {
    if (needsCode && !code) {
      form.setError('code', { message: 'Enter your two-factor code' }, { shouldFocus: true })
      return
    }
    try {
      await remove.mutateAsync({ password, code: code || undefined })
      await navigate({ to: '/' })
      clearSession()
      queryClient.clear()
      toast.success('Your account has been deleted')
    } catch (err) {
      const message = getApiErrorMessage(err, 'Could not delete your account')
      switch (accountErrorCode(err)) {
        case 'wrong_password':
          form.setError('password', { message }, { shouldFocus: true })
          return
        case 'mfa_required':
          setNeedsCode(true)
          form.setError('code', { message })
          return
        case 'mfa_invalid':
          form.setError('code', { message }, { shouldFocus: true })
          return
        default:
          toast.error(message)
      }
    }
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete your account?</DialogTitle>
          <DialogDescription>
            You will be signed out on every device and cannot sign in to {profile.venue.name} again.
            Confirm that it is you to continue.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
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
            {needsCode && (
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Two-factor code</FormLabel>
                    <FormControl>
                      <IconInput
                        icon={ShieldCheck}
                        autoComplete="one-time-code"
                        placeholder="6-digit code or a recovery code"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <DialogFooter className='gap-2 sm:gap-0'>
              <Button
                type="button"
                variant="outline"
                disabled={remove.isPending}
                onClick={() => onOpenChange(false)}
              >
                Keep my account
              </Button>
              <Button type="submit" variant="destructive" disabled={remove.isPending}>
                <Trash2 /> {remove.isPending ? 'Deleting…' : 'Delete my account'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
