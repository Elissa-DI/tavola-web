import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import {
  BadgeCheck,
  CalendarDays,
  ChevronRight,
  KeyRound,
  type LucideIcon,
  MailWarning,
  MonitorSmartphone,
  Pencil,
  Save,
  Send,
  ShieldCheck,
  Store,
  User,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Skeleton } from '@/components/ui/skeleton'
import { IconInput } from '@/features/auth/components/auth-input'
import { ChangeEmailDialog } from '@/features/auth/components/change-email-dialog'
import { DeleteAccountCard } from '@/features/auth/components/delete-account-card'
import {
  useAccountProfile,
  useCancelEmailChange,
  useSendPasswordSetup,
  useSendVerifyEmail,
  useUpdateProfile,
} from '@/features/auth/hooks/use-auth'
import type { AccountProfile } from '@/features/auth/interfaces'
import { profileSchema, type ProfileValues } from '@/features/auth/schemas/auth.schema'
import { setSession } from '@/features/auth/store/slices/auth.slice'
import { getApiErrorMessage } from '@/lib/api-error'
import { useAppDispatch, useCurrentUser, useCurrentVenue } from '@/store/store.hooks'

/** The signed-in person's own page: who they are here, and what they can change. */
export function ProfileView() {
  const query = useAccountProfile()
  const profile = query.data

  // An address confirmed in another tab must reach the header too.
  const dispatch = useAppDispatch()
  const stored = useCurrentUser()
  const venue = useCurrentVenue()
  useEffect(() => {
    if (profile && stored && profile.user.email !== stored.email) {
      dispatch(setSession({ user: profile.user, venue }))
    }
  }, [profile, stored, venue, dispatch])

  if (query.isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-28 w-full rounded-xl" />
        <div className="grid gap-6 lg:grid-cols-5">
          <Skeleton className="h-80 rounded-xl lg:col-span-3" />
          <Skeleton className="h-80 rounded-xl lg:col-span-2" />
        </div>
      </div>
    )
  }
  if (!profile) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="text-sm text-destructive">
            {getApiErrorMessage(query.error, 'Could not load your profile.')}
          </p>
          <Button variant="outline" onClick={() => void query.refetch()}>
            Try again
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Identity profile={profile} />
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <NameCard profile={profile} />
          <EmailCard profile={profile} />
        </div>
        <div className="space-y-6 lg:col-span-2">
          <VenueCard profile={profile} />
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Staying safe</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 pt-0">
              <SettingsLink
                to="/settings/security"
                icon={ShieldCheck}
                title="Password and two-factor"
                hint={
                  profile.user.mfa_enabled ? 'Two-factor is on' : 'Two-factor is off. Turn it on.'
                }
              />
              <SettingsLink
                to="/settings/sessions"
                icon={MonitorSmartphone}
                title="Active sessions"
                hint="Devices signed in as you"
              />
            </CardContent>
          </Card>
        </div>
      </div>
      <DeleteAccountCard profile={profile} />
    </div>
  )
}

function Identity({ profile }: { profile: AccountProfile }) {
  const { user } = profile
  const name = [user.first_name, user.last_name].filter(Boolean).join(' ')
  const initials =
    ((user.first_name?.[0] ?? '') + (user.last_name?.[0] ?? '')).toUpperCase() ||
    user.email[0].toUpperCase()

  return (
    <div className="flex flex-col gap-4 rounded-xl border bg-card p-5 sm:flex-row sm:items-center sm:p-6">
      <Avatar className="h-16 w-16">
        <AvatarFallback className="bg-primary text-xl font-semibold text-primary-foreground">
          {initials}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1 space-y-1.5">
        <h2 className="truncate text-xl font-semibold">{name || user.email}</h2>
        <div className="flex flex-wrap items-center gap-2">
          {(profile.roles ?? []).map((role) => (
            <Badge key={role} variant="secondary" className="gap-1">
              <ShieldCheck className="h-3 w-3" /> {role}
            </Badge>
          ))}
          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarDays className="h-4 w-4" /> Member since{' '}
            {new Date(profile.member_since).toLocaleDateString(undefined, { dateStyle: 'long' })}
          </span>
        </div>
      </div>
    </div>
  )
}

function NameCard({ profile }: { profile: AccountProfile }) {
  const update = useUpdateProfile()
  const { first_name, last_name } = profile.user
  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    values: { first_name: first_name ?? '', last_name: last_name ?? '' },
    resetOptions: { keepDirtyValues: true },
  })

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await update.mutateAsync(values)
      form.reset(values)
      toast.success('Your name has been updated')
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not update your name'))
    }
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Your name</CardTitle>
        <CardDescription>Shown to your team on orders, tables and messages.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="first_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First name</FormLabel>
                    <FormControl>
                      <IconInput
                        icon={User}
                        autoComplete="given-name"
                        placeholder="e.g. Jane"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="last_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last name (optional)</FormLabel>
                    <FormControl>
                      <IconInput
                        icon={User}
                        autoComplete="family-name"
                        placeholder="e.g. Mukamana"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button type="submit" disabled={!form.formState.isDirty || update.isPending}>
              <Save /> {update.isPending ? 'Saving…' : 'Save name'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

function EmailCard({ profile }: { profile: AccountProfile }) {
  const { user, pending_email, has_password } = profile
  const [open, setOpen] = useState(false)
  const verify = useSendVerifyEmail()
  const cancel = useCancelEmailChange()
  const setup = useSendPasswordSetup()
  const confirm = useConfirm()

  const run = (
    action: { mutate: typeof verify.mutate },
    done: string,
    failed: string,
  ) =>
    action.mutate(undefined, {
      onSuccess: () => toast.success(done),
      onError: (err) => toast.error(getApiErrorMessage(err, failed)),
    })

  const cancelChange = async () => {
    const ok = await confirm({
      title: 'Cancel this email change?',
      description: `The link we sent to ${pending_email} will stop working.`,
      confirmLabel: 'Cancel the change',
      cancelLabel: 'Keep it',
      tone: 'destructive',
    })
    if (ok) run(cancel, 'Email change cancelled', 'Could not cancel the change')
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Email</CardTitle>
        <CardDescription>You sign in with this address and get account emails here.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="break-all font-medium">{user.email}</span>
            {user.email_verified ? (
              <Badge variant="secondary" className="gap-1">
                <BadgeCheck className="h-3 w-3" /> Verified
              </Badge>
            ) : (
              <Badge variant="outline" className="gap-1">
                <MailWarning className="h-3 w-3" /> Not verified
              </Badge>
            )}
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {!user.email_verified && (
              <Button
                variant="outline"
                size="sm"
                disabled={verify.isPending}
                onClick={() =>
                  run(verify, 'Verification email sent', 'Could not send the verification email')
                }
              >
                <Send /> {verify.isPending ? 'Sending…' : 'Verify'}
              </Button>
            )}
            {has_password && (
              <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
                <Pencil /> Change
              </Button>
            )}
          </div>
        </div>

        {pending_email && (
          <div
            role="status"
            className="flex flex-col gap-3 rounded-lg bg-accent p-4 text-sm text-accent-foreground sm:flex-row sm:items-center sm:justify-between"
          >
            <p>
              Waiting for you to open the link we sent to{' '}
              <span className="break-all font-medium">{pending_email}</span>.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="shrink-0"
              disabled={cancel.isPending}
              onClick={() => void cancelChange()}
            >
              <X /> Cancel change
            </Button>
          </div>
        )}

        {!has_password && (
          <div className="flex flex-col gap-3 rounded-lg bg-muted p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
            <p>
              You sign in with Google or Apple and have no password yet. Set one to change your
              email or delete your account.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="shrink-0"
              disabled={setup.isPending}
              onClick={() =>
                run(setup, `We sent a link to ${user.email}`, 'Could not send the link')
              }
            >
              <KeyRound /> {setup.isPending ? 'Sending…' : 'Set a password'}
            </Button>
          </div>
        )}
      </CardContent>
      <ChangeEmailDialog currentEmail={user.email} open={open} onOpenChange={setOpen} />
    </Card>
  )
}

function VenueCard({ profile }: { profile: AccountProfile }) {
  const { venue } = profile
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Store className="h-4 w-4 text-primary" /> {venue.name}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 pt-0 text-sm">
        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">Type</span>
          <span className="capitalize">{venue.type.replace(/_/g, ' ')}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">Sign-in name</span>
          <span className="break-all">{venue.slug}</span>
        </div>
      </CardContent>
    </Card>
  )
}

function SettingsLink({
  to,
  icon: Icon,
  title,
  hint,
}: {
  to: '/settings/security' | '/settings/sessions'
  icon: LucideIcon
  title: string
  hint: string
}) {
  return (
    <Link
      to={to}
      className="group -mx-2 flex items-center gap-3 rounded-lg p-2 outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium">{title}</span>
        <span className="block text-xs text-muted-foreground">{hint}</span>
      </span>
      <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </Link>
  )
}
