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
import { useUpdateVenue } from '@/features/platform/hooks/use-console'
import type { PlatformVenue } from '@/features/platform/interfaces'
import { run } from '@/features/platform/lib/run'
import {
  editVenueSchema,
  type EditVenueValues,
} from '@/features/platform/schemas/console.schema'
import { VenueTypeSelect } from './venue-type-select'

interface EditVenueDialogProps {
  venue: PlatformVenue
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditVenueDialog({ venue, open, onOpenChange }: EditVenueDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <EditForm venue={venue} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

function EditForm({ venue, onClose }: { venue: PlatformVenue; onClose: () => void }) {
  const update = useUpdateVenue(venue.id)
  const form = useForm<EditVenueValues>({
    resolver: zodResolver(editVenueSchema),
    defaultValues: { name: venue.name, venue_type: venue.type },
  })
  const onSubmit = form.handleSubmit(async (values) => {
    if (await run(update.mutateAsync(values), 'Venue updated', 'Could not update the venue')) {
      onClose()
    }
  })

  return (
    <>
      <DialogHeader>
        <DialogTitle>Edit {venue.name}</DialogTitle>
        <DialogDescription>
          Staff keep signing in with {venue.slug}, whatever the name.
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Venue name</FormLabel>
                <FormControl>
                  <Input autoComplete="off" placeholder="Trattoria Nove" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="venue_type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Type</FormLabel>
                <VenueTypeSelect
                  value={field.value}
                  onChange={field.onChange}
                  current={venue.type}
                />
                <FormMessage />
              </FormItem>
            )}
          />
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={onClose}>
              <X /> Cancel
            </Button>
            <Button type="submit" disabled={update.isPending}>
              <Save /> {update.isPending ? 'Saving…' : 'Save venue'}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </>
  )
}
