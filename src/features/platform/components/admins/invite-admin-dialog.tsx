import { zodResolver } from '@hookform/resolvers/zod'
import { Send, X } from 'lucide-react'
import { useForm } from 'react-hook-form'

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
import { Input } from '@/components/ui/input'
import { useInviteAdmin } from '@/features/platform/hooks/use-console'
import { run } from '@/features/platform/lib/run'
import {
  inviteAdminSchema,
  type InviteAdminValues,
} from '@/features/platform/schemas/console.schema'

export function InviteAdminDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <InviteForm onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

function InviteForm({ onClose }: { onClose: () => void }) {
  const invite = useInviteAdmin()
  const form = useForm<InviteAdminValues>({
    resolver: zodResolver(inviteAdminSchema),
    defaultValues: { name: '', email: '' },
  })
  const onSubmit = form.handleSubmit(async (values) => {
    const ok = await run(
      invite.mutateAsync(values),
      `Invitation sent to ${values.email}`,
      'Could not invite this admin',
    )
    if (ok) onClose()
  })

  return (
    <>
      <DialogHeader>
        <DialogTitle>Invite a platform admin</DialogTitle>
        <DialogDescription>
          They get an email with a link to choose their password. An admin can do everything
          in this console.
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input autoComplete="off" placeholder="Aline Uwase" {...field} />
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
                  <Input
                    type="email"
                    autoComplete="off"
                    placeholder="aline@example.com"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={onClose}>
              <X /> Cancel
            </Button>
            <Button type="submit" disabled={invite.isPending}>
              <Send /> {invite.isPending ? 'Sending…' : 'Send invitation'}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </>
  )
}
