import { zodResolver } from '@hookform/resolvers/zod'
import { Trash2, X } from 'lucide-react'
import { useMemo } from 'react'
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
import { useDeleteVenue } from '@/features/platform/hooks/use-console'
import type { PlatformVenue } from '@/features/platform/interfaces'
import { run } from '@/features/platform/lib/run'
import {
  deleteVenueSchema,
  type DeleteVenueValues,
} from '@/features/platform/schemas/console.schema'

interface DeleteVenueDialogProps {
  venue: PlatformVenue
  open: boolean
  onOpenChange: (open: boolean) => void
  onDeleted?: () => void
}

/** Asks for the venue's name and the admin's password before deleting. */
export function DeleteVenueDialog({
  venue,
  open,
  onOpenChange,
  onDeleted,
}: DeleteVenueDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DeleteForm venue={venue} onClose={() => onOpenChange(false)} onDeleted={onDeleted} />
      </DialogContent>
    </Dialog>
  )
}

function DeleteForm({
  venue,
  onClose,
  onDeleted,
}: {
  venue: PlatformVenue
  onClose: () => void
  onDeleted: (() => void) | undefined
}) {
  const remove = useDeleteVenue(venue.id)
  const schema = useMemo(() => deleteVenueSchema(venue.name), [venue.name])
  const form = useForm<DeleteVenueValues>({
    resolver: zodResolver(schema),
    defaultValues: { confirm_name: '', password: '' },
  })
  const onSubmit = form.handleSubmit(async (values) => {
    const ok = await run(
      remove.mutateAsync(values),
      `${venue.name} deleted. You can restore it for 30 days.`,
      'Could not delete the venue',
    )
    if (!ok) return
    onClose()
    onDeleted?.()
  })

  return (
    <>
      <DialogHeader>
        <DialogTitle>Delete {venue.name}?</DialogTitle>
        <DialogDescription>
          Its staff are signed out and can’t sign in, and its guest pages go offline right
          away. You can restore it with all its data for 30 days.
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <FormField
            control={form.control}
            name="confirm_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Type <span className="select-all font-semibold">{venue.name}</span> to confirm
                </FormLabel>
                <FormControl>
                  <Input autoComplete="off" placeholder={venue.name} {...field} />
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
                <FormLabel>Your password</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    autoComplete="current-password"
                    placeholder="The password you sign in with"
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
            <Button type="submit" variant="destructive" disabled={remove.isPending}>
              <Trash2 /> {remove.isPending ? 'Deleting…' : 'Delete venue'}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </>
  )
}
