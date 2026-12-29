import { toast } from 'sonner'

import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { getApiErrorMessage } from '@/lib/api-error'
import { useSetWaiterAvailability, useWaiterAvailability } from '../hooks/use-orders'

/** On or off shift: only people on shift are sent deliveries and calls. */
export function ShiftSwitch() {
  const onShift = useWaiterAvailability(true)
  const setAvailability = useSetWaiterAvailability()

  if (onShift.isLoading) return <Skeleton className="h-9 w-28 rounded-full" />
  if (onShift.data === undefined) return null

  return (
    <div className="flex h-10 items-center gap-2 rounded-full border bg-card px-4">
      <Switch
        id="on-shift"
        checked={onShift.data}
        disabled={setAvailability.isPending}
        onCheckedChange={(next) =>
          setAvailability.mutate(next, {
            onSuccess: () =>
              toast.success(
                next ? 'You are on shift. Deliveries and calls come to you' : 'You are off shift',
              ),
            onError: (err) => toast.error(getApiErrorMessage(err, 'Could not change your shift')),
          })
        }
      />
      <Label htmlFor="on-shift" className="cursor-pointer whitespace-nowrap text-sm">
        On shift
      </Label>
    </div>
  )
}
