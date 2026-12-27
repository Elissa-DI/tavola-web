import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { ArrowRight, MailCheck, Plus } from 'lucide-react'
import { useState } from 'react'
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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DetailItem,
  DetailList,
} from '@/features/platform/components/shared/detail-list'
import { useCreateVenue } from '@/features/platform/hooks/use-platform-venues'
import { type CreateVenueResult, VENUE_TYPES } from '@/features/platform/interfaces'
import { VENUE_TYPE_META } from '@/features/platform/lib/meta'
import {
  venueDefaults,
  type VenueFormValues,
  venueSchema,
} from '@/features/platform/schemas/platform.schema'
import { getApiErrorMessage } from '@/lib/api-error'

interface VenueFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Creates a venue and its owner, then shows what the owner needs to get in. */
export function VenueFormDialog({ open, onOpenChange }: VenueFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <VenueSteps onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

/** Unmounts with the dialog, so every opening starts at the form. */
function VenueSteps({ onClose }: { onClose: () => void }) {
  const [created, setCreated] = useState<CreateVenueResult | null>(null)
  return created ? (
    <CreatedStep created={created} onDone={onClose} />
  ) : (
    <FormStep onCreated={setCreated} onCancel={onClose} />
  )
}

function FormStep({
  onCreated,
  onCancel,
}: {
  onCreated: (result: CreateVenueResult) => void
  onCancel: () => void
}) {
  const create = useCreateVenue()
  const form = useForm<VenueFormValues>({
    resolver: zodResolver(venueSchema),
    defaultValues: venueDefaults,
  })

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      onCreated(await create.mutateAsync(values))
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not create the venue'))
    }
  })

  return (
    <>
      <DialogHeader>
        <DialogTitle>New venue</DialogTitle>
        <DialogDescription>
          Creates the venue, its default roles and an owner account.
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
            <FormField
              control={form.control}
              name="venue_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Venue name</FormLabel>
                  <FormControl>
                    <Input placeholder="Trattoria Nove" {...field} />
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
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {VENUE_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {VENUE_TYPE_META[type].label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="owner_email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Owner email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    autoComplete="off"
                    placeholder="owner@venue.com"
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  The owner gets a link here to set their own password.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="first_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Owner first name (optional)</FormLabel>
                  <FormControl>
                    <Input autoComplete="off" {...field} />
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
                  <FormLabel>Owner last name (optional)</FormLabel>
                  <FormControl>
                    <Input autoComplete="off" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={create.isPending}>
              <Plus /> {create.isPending ? 'Creating…' : 'Create venue'}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </>
  )
}

/**
 * The API sends the invitation on a best-effort basis and never reports whether
 * it left, so this says what to do if it doesn't arrive.
 */
function CreatedStep({
  created: { venue, owner },
  onDone,
}: {
  created: CreateVenueResult
  onDone: () => void
}) {
  return (
    <>
      <DialogHeader>
        <span className="mb-1 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
          <MailCheck className="h-5 w-5" aria-hidden />
        </span>
        <DialogTitle>{venue.name} is ready</DialogTitle>
        <DialogDescription>
          {owner.email} will get an email with a link to set their password. No password
          is shown here or sent by email.
        </DialogDescription>
      </DialogHeader>
      <div className="rounded-lg border p-4">
        <DetailList>
          <DetailItem label="Venue to sign in with">
            <code className="select-all font-mono">{venue.slug}</code>
          </DetailItem>
          <DetailItem label="Owner">{owner.email}</DetailItem>
          <DetailItem label="Package">None yet</DetailItem>
        </DetailList>
      </div>
      <p className="text-sm text-muted-foreground">
        If the email doesn’t arrive or the link expires, the owner can use “Forgot
        password” on the venue sign-in page. Core features work now; assign a package to
        add the rest.
      </p>
      <DialogFooter className="gap-2 sm:gap-0">
        <Button variant="outline" onClick={onDone}>
          Done
        </Button>
        <Button asChild>
          <Link
            to="/admin/venues/$venueId"
            params={{ venueId: venue.id }}
            onClick={onDone}
          >
            <ArrowRight /> Assign a package
          </Link>
        </Button>
      </DialogFooter>
    </>
  )
}
