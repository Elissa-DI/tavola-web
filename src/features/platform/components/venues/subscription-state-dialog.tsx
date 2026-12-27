import { zodResolver } from '@hookform/resolvers/zod'
import { Save } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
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
import { useSetSubscriptionState } from '@/features/platform/hooks/use-platform-subscriptions'
import {
  type PlatformSubscription,
  type PlatformVenue,
  SUBSCRIPTION_STATES,
  type SubscriptionState,
} from '@/features/platform/interfaces'
import { SUBSCRIPTION_STATE_META } from '@/features/platform/lib/meta'
import {
  subscriptionStateSchema,
  type SubscriptionStateValues,
} from '@/features/platform/schemas/platform.schema'
import { getApiErrorMessage } from '@/lib/api-error'

const EFFECT: Record<SubscriptionState, string> = {
  trialing: 'Every feature in the package works.',
  active: 'Every feature in the package works.',
  past_due: 'Optional features keep working until the grace period ends, then stop.',
  canceled: 'Optional features stop right away. Core features keep working.',
}

interface SubscriptionStateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  venue: PlatformVenue
  subscription: PlatformSubscription
}

export function SubscriptionStateDialog({
  open,
  onOpenChange,
  venue,
  subscription,
}: SubscriptionStateDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Change subscription state</DialogTitle>
          <DialogDescription>
            {venue.name} is {SUBSCRIPTION_STATE_META[subscription.state].label.toLowerCase()}{' '}
            now. The change takes effect right away.
          </DialogDescription>
        </DialogHeader>
        {/* Mounted per opening, so the form always starts from the live state. */}
        <StateForm
          venue={venue}
          current={subscription.state}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

function StateForm({
  venue,
  current,
  onClose,
}: {
  venue: PlatformVenue
  current: SubscriptionState
  onClose: () => void
}) {
  const confirm = useConfirm()
  const setState = useSetSubscriptionState(venue.id)
  const form = useForm<SubscriptionStateValues>({
    resolver: zodResolver(subscriptionStateSchema),
    defaultValues: { state: current, grace_days: '7' },
  })
  const state = form.watch('state')

  const onSubmit = form.handleSubmit(async (values) => {
    const graceDays = Number(values.grace_days)
    const cutsAccess =
      values.state === 'canceled' || (values.state === 'past_due' && graceDays === 0)
    if (cutsAccess) {
      const ok = await confirm({
        title: `Turn off optional features for ${venue.name}?`,
        description:
          values.state === 'canceled'
            ? 'Canceling stops every optional feature right away. Core features keep working. You can set the subscription back to active later.'
            : 'Past due with no grace period stops every optional feature right away. Core features keep working.',
        confirmLabel:
          values.state === 'canceled' ? 'Cancel the subscription' : 'Set to past due',
        cancelLabel: 'Go back',
        tone: 'destructive',
      })
      if (!ok) return
    }
    try {
      await setState.mutateAsync({
        state: values.state,
        ...(values.state === 'past_due' && { grace_days: graceDays }),
      })
      toast.success(
        `Subscription is now ${SUBSCRIPTION_STATE_META[values.state].label.toLowerCase()}`,
      )
      onClose()
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not change the subscription state'))
    }
  })

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <FormField
          control={form.control}
          name="state"
          render={({ field }) => (
            <FormItem>
              <FormLabel>State</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {SUBSCRIPTION_STATES.map((value) => (
                    <SelectItem key={value} value={value}>
                      {SUBSCRIPTION_STATE_META[value].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormDescription>{EFFECT[state]}</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        {state === 'past_due' && (
          <FormField
            control={form.control}
            name="grace_days"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Grace period in days</FormLabel>
                <FormControl>
                  <Input type="number" min={0} max={90} {...field} />
                </FormControl>
                <FormDescription>
                  Counted from now, up to 90. Use 0 for no grace period.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={setState.isPending}>
            <Save /> {setState.isPending ? 'Saving…' : 'Change state'}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  )
}
