import { zodResolver } from '@hookform/resolvers/zod'
import { KeyRound, LogOut, Save } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'

import { useConfirm } from '@/components/confirm-dialog'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AdminPasswordDialog } from '@/features/platform/components/auth/admin-password-dialog'
import { SessionsList } from '@/features/platform/components/shared/sessions-list'
import {
  useMySessions,
  useRevokeMyOtherSessions,
  useRevokeMySession,
  useUpdateMe,
} from '@/features/platform/hooks/use-console'
import { usePlatformAdmin } from '@/features/platform/hooks/use-platform-auth'
import { run } from '@/features/platform/lib/run'
import {
  adminProfileSchema,
  type AdminProfileValues,
} from '@/features/platform/schemas/console.schema'

/** The signed-in admin's own account. */
export function AdminProfile() {
  const [changing, setChanging] = useState(false)
  return (
    <div className="space-y-6">
      <PageHeader title="Your profile" description="Your name, password and signed-in devices." />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <NameCard />
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Password</CardTitle>
              <CardDescription>
                Changing it signs you out on every device, including this one.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" onClick={() => setChanging(true)}>
                <KeyRound /> Change password
              </Button>
              <AdminPasswordDialog open={changing} onOpenChange={setChanging} />
            </CardContent>
          </Card>
        </div>
        <SessionsCard />
      </div>
    </div>
  )
}

function NameCard() {
  const admin = usePlatformAdmin()
  const update = useUpdateMe()
  const form = useForm<AdminProfileValues>({
    resolver: zodResolver(adminProfileSchema),
    values: { name: admin?.name ?? '' },
  })
  const onSubmit = form.handleSubmit(({ name }) =>
    run(update.mutateAsync(name), 'Profile saved', 'Could not save your profile'),
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Details</CardTitle>
        <CardDescription>Role: Platform admin</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input autoComplete="name" placeholder="Aline Uwase" {...field} />
                  </FormControl>
                  <FormDescription>Other admins see this name.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="space-y-2">
              <Label htmlFor="admin-email">Email</Label>
              <Input id="admin-email" value={admin?.email ?? ''} readOnly disabled />
            </div>
            <Button type="submit" disabled={update.isPending || !form.formState.isDirty}>
              <Save /> {update.isPending ? 'Saving…' : 'Save changes'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

function SessionsCard() {
  const query = useMySessions()
  const revoke = useRevokeMySession()
  const revokeOthers = useRevokeMyOtherSessions()
  const confirm = useConfirm()
  const active = query.data?.filter((session) => session.active)

  const onRevoke = async (id: string) => {
    const ok = await confirm({
      title: 'Sign out this device?',
      description: 'It has to sign in again to open the console.',
      confirmLabel: 'Sign out device',
      tone: 'destructive',
    })
    if (ok) await run(revoke.mutateAsync(id), 'Device signed out', 'Could not sign out the device')
  }
  const onRevokeOthers = async () => {
    const ok = await confirm({
      title: 'Sign out everywhere else?',
      description: 'Every device except this one has to sign in again.',
      confirmLabel: 'Sign out others',
      tone: 'destructive',
    })
    if (ok) {
      await run(
        revokeOthers.mutateAsync(undefined),
        'Signed out everywhere else',
        'Could not sign out the other devices',
      )
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Signed-in devices</CardTitle>
        <CardDescription>Sign out anything you do not recognise.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <SessionsList
          sessions={active}
          error={query.error}
          onRetry={() => void query.refetch()}
          onRevoke={(session) => void onRevoke(session.id)}
          revoking={revoke.isPending}
        />
        {active?.some((session) => !session.current) && (
          <Button
            variant="outline"
            disabled={revokeOthers.isPending}
            onClick={() => void onRevokeOthers()}
          >
            <LogOut /> Sign out everywhere else
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
