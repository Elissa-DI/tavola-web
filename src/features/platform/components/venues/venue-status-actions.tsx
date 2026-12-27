import { Ban, CirclePause, CirclePlay, type LucideIcon } from 'lucide-react'
import { toast } from 'sonner'

import { type ConfirmOptions, useConfirm } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'
import { useSetVenueStatus } from '@/features/platform/hooks/use-platform-venues'
import type { PlatformVenue, VenueStatus } from '@/features/platform/interfaces'
import { getApiErrorMessage } from '@/lib/api-error'

interface StatusAction {
  label: string
  icon: LucideIcon
  done: string
  confirm: (name: string) => ConfirmOptions
}

// The API only takes the guest pages offline for a venue that isn't active. It
// does not block staff sign-in, so the prompts must not promise that.
const OFFLINE =
  'Its guest menu, table QR codes and waiter calls stop working right away. Venue staff can still sign in and use Tavola.'

const ACTIONS: Record<VenueStatus, StatusAction> = {
  active: {
    label: 'Reactivate',
    icon: CirclePlay,
    done: 'reactivated',
    confirm: (name) => ({
      title: `Reactivate ${name}?`,
      description: 'Its guest menu, table QR codes and waiter calls come back online.',
      confirmLabel: 'Reactivate venue',
    }),
  },
  suspended: {
    label: 'Suspend',
    icon: CirclePause,
    done: 'suspended',
    confirm: (name) => ({
      title: `Suspend ${name}?`,
      description: `${OFFLINE} You can reactivate it at any time.`,
      confirmLabel: 'Suspend venue',
      tone: 'destructive',
    }),
  },
  closed: {
    label: 'Close',
    icon: Ban,
    done: 'closed',
    confirm: (name) => ({
      title: `Close ${name}?`,
      description: `Use this when a venue has left Tavola. ${OFFLINE} Its data and subscription are kept, so cancel the subscription separately. You can reactivate the venue later.`,
      confirmLabel: 'Close venue',
      tone: 'destructive',
    }),
  },
}

const NEXT_STATUSES: Record<VenueStatus, VenueStatus[]> = {
  active: ['suspended', 'closed'],
  suspended: ['active', 'closed'],
  closed: ['active'],
}

/** Suspend, close and reactivate buttons; `compact` shows icons only. */
export function VenueStatusActions({
  venue,
  compact = false,
}: {
  venue: PlatformVenue
  compact?: boolean
}) {
  const confirm = useConfirm()
  const setStatus = useSetVenueStatus()

  const change = async (status: VenueStatus) => {
    const action = ACTIONS[status]
    if (!(await confirm(action.confirm(venue.name)))) return
    try {
      await setStatus.mutateAsync({ id: venue.id, status })
      toast.success(`${venue.name} ${action.done}`)
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not change the venue status'))
    }
  }

  return NEXT_STATUSES[venue.status].map((status) => {
    const { label, icon: Icon } = ACTIONS[status]
    return compact ? (
      <Button
        key={status}
        size="icon"
        variant="ghost"
        aria-label={`${label} ${venue.name}`}
        title={label}
        disabled={setStatus.isPending}
        onClick={() => void change(status)}
      >
        <Icon className={status === 'active' ? undefined : 'text-destructive'} />
      </Button>
    ) : (
      <Button
        key={status}
        variant={status === 'active' ? 'default' : 'outline'}
        disabled={setStatus.isPending}
        onClick={() => void change(status)}
      >
        <Icon /> {label}
      </Button>
    )
  })
}
