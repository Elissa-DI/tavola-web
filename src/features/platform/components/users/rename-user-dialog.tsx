import { zodResolver } from '@hookform/resolvers/zod'
import { Save, X } from 'lucide-react'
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
import { useRenameUser } from '@/features/platform/hooks/use-console'
import type { PlatformUser } from '@/features/platform/interfaces/console'
import { run } from '@/features/platform/lib/run'
import {
  renameUserSchema,
  type RenameUserValues,
} from '@/features/platform/schemas/console.schema'

export function RenameUserDialog({
  user,
  open,
  onOpenChange,
}: {
  user: PlatformUser
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <RenameForm user={user} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

/** Unmounts with the dialog, so every opening starts from the current name. */
function RenameForm({ user, onClose }: { user: PlatformUser; onClose: () => void }) {
  const rename = useRenameUser(user.id)
  const form = useForm<RenameUserValues>({
    resolver: zodResolver(renameUserSchema),
    defaultValues: { first_name: user.first_name, last_name: user.last_name },
  })
  const onSubmit = form.handleSubmit(async (values) => {
    if (await run(rename.mutateAsync(values), 'Name updated', 'Could not update the name')) {
      onClose()
    }
  })

  return (
    <>
      <DialogHeader>
        <DialogTitle>Edit name</DialogTitle>
        <DialogDescription>{user.email} keeps the same sign-in.</DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {(
            [
              ['first_name', 'First name', 'Aline'],
              ['last_name', 'Last name (optional)', 'Uwase'],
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
                    <Input autoComplete="off" placeholder={placeholder} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={onClose}>
              <X /> Cancel
            </Button>
            <Button type="submit" disabled={rename.isPending}>
              <Save /> {rename.isPending ? 'Saving…' : 'Save name'}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </>
  )
}
