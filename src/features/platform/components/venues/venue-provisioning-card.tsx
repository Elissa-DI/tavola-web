import { zodResolver } from '@hookform/resolvers/zod'
import { Pencil, Save, Server } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import {
  DetailItem,
  DetailList,
} from '@/features/platform/components/shared/detail-list'
import { ErrorState } from '@/features/platform/components/shared/screen-state'
import { StatusBadge } from '@/features/platform/components/shared/status-badge'
import {
  useProvisioning,
  useRequestProvisioning,
  useUpdateProvisioning,
  useVenueSubscription,
} from '@/features/platform/hooks/use-platform-subscriptions'
import {
  type PlatformVenue,
  type Provisioning,
  PROVISIONING_STATUSES,
} from '@/features/platform/interfaces'
import { formatDate } from '@/features/platform/lib/format'
import { PROVISIONING_META } from '@/features/platform/lib/meta'
import {
  provisioningSchema,
  type ProvisioningValues,
} from '@/features/platform/schemas/platform.schema'
import { getApiErrorMessage } from '@/lib/api-error'

const DEDICATED_FEATURE = 'dedicated_instance'

export function VenueProvisioningCard({ venue }: { venue: PlatformVenue }) {
  const query = useProvisioning(venue.id)
  const [editing, setEditing] = useState(false)
  const provisioning = query.data

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Dedicated instance</CardTitle>
        <CardDescription>
          Tracks the work of giving this venue its own deployment. Nothing is provisioned
          automatically.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {provisioning ? (
          <div className="space-y-4">
            <DetailList>
              <DetailItem label="Status">
                <StatusBadge meta={PROVISIONING_META[provisioning.status]} />
              </DetailItem>
              {provisioning.requested_at && (
                <DetailItem label="Requested">
                  {formatDate(provisioning.requested_at)}
                </DetailItem>
              )}
              {provisioning.activated_at && (
                <DetailItem label="First active">
                  {formatDate(provisioning.activated_at)}
                </DetailItem>
              )}
            </DetailList>
            {provisioning.notes && (
              <div className="rounded-md bg-muted p-3 text-sm">
                <p className="mb-1 text-xs text-muted-foreground">Notes</p>
                <p className="whitespace-pre-wrap break-words">{provisioning.notes}</p>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <RequestButton venue={venue} provisioning={provisioning} />
              <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                <Pencil /> Update status
              </Button>
            </div>
            <Dialog open={editing} onOpenChange={setEditing}>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Update dedicated instance</DialogTitle>
                  <DialogDescription>
                    Record where the work for {venue.name} stands.
                  </DialogDescription>
                </DialogHeader>
                <ProvisioningForm
                  venue={venue}
                  provisioning={provisioning}
                  onClose={() => setEditing(false)}
                />
              </DialogContent>
            </Dialog>
          </div>
        ) : query.isError ? (
          <ErrorState
            title="Could not load the instance status"
            error={query.error}
            onRetry={() => void query.refetch()}
          />
        ) : (
          <div className="space-y-3" role="status" aria-label="Loading instance status">
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-8 w-32" />
          </div>
        )}
      </CardContent>
    </Card>
  )
}

/** Offered only before work starts: a request resets the notes and dates. */
function RequestButton({
  venue,
  provisioning,
}: {
  venue: PlatformVenue
  provisioning: Provisioning
}) {
  const confirm = useConfirm()
  const request = useRequestProvisioning(venue.id)
  const { data: view } = useVenueSubscription(venue.id)

  if (provisioning.status !== 'none' && provisioning.status !== 'failed') return null
  if (view && !view.entitlements.features[DEDICATED_FEATURE]) {
    return (
      <p className="w-full text-sm text-muted-foreground">
        To request one, the venue needs the Dedicated instance feature from its package or
        a grant.
      </p>
    )
  }

  const submit = async () => {
    const ok = await confirm({
      title: `Request a dedicated instance for ${venue.name}?`,
      description: provisioning.notes
        ? 'Sets the status to requested and clears the current notes and dates.'
        : 'Sets the status to requested so the infrastructure work can start.',
      confirmLabel: 'Request instance',
    })
    if (!ok) return
    try {
      await request.mutateAsync()
      toast.success('Dedicated instance requested')
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not request the instance'))
    }
  }

  return (
    <Button size="sm" disabled={!view || request.isPending} onClick={() => void submit()}>
      <Server /> {request.isPending ? 'Requesting…' : 'Request instance'}
    </Button>
  )
}

function ProvisioningForm({
  venue,
  provisioning,
  onClose,
}: {
  venue: PlatformVenue
  provisioning: Provisioning
  onClose: () => void
}) {
  const confirm = useConfirm()
  const update = useUpdateProvisioning(venue.id)
  const form = useForm<ProvisioningValues>({
    resolver: zodResolver(provisioningSchema),
    defaultValues: { status: provisioning.status, notes: provisioning.notes ?? '' },
  })

  const onSubmit = form.handleSubmit(async (values) => {
    // The first activation flips the venue's deployment, and the API has no way back.
    if (values.status === 'active' && !provisioning.activated_at) {
      const ok = await confirm({
        title: `Mark ${venue.name} as running on a dedicated instance?`,
        description:
          'This changes the venue’s deployment to dedicated. Changing the status later does not switch it back.',
        confirmLabel: 'Mark as active',
        cancelLabel: 'Go back',
      })
      if (!ok) return
    }
    try {
      await update.mutateAsync(values)
      toast.success('Dedicated instance updated')
      onClose()
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not update the instance'))
    }
  })

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-4">
        <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Status</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {PROVISIONING_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {PROVISIONING_META[status].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Textarea rows={4} {...field} />
              </FormControl>
              <FormDescription>Up to 400 characters. For Tavola staff.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={update.isPending}>
            <Save /> {update.isPending ? 'Saving…' : 'Save changes'}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  )
}
