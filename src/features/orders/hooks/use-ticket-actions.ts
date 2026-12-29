import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
import { getApiErrorMessage } from '@/lib/api-error'
import type { ServeTiming, Ticket, TicketStatus } from '../interfaces'
import { useSetServeTiming, useSetTicketStation, useSetTicketStatus } from './use-orders'

const DONE_TEXT: Record<TicketStatus, string> = {
  queued: 'Ticket waiting',
  preparing: 'Started preparing',
  ready: 'Done. A waiter is being sent',
  served: 'Marked as served',
  cancelled: 'Ticket cancelled',
}

/** What people do to tickets, with the same wording on every screen. */
export function useTicketActions(orderId?: string) {
  const confirm = useConfirm()
  const setStatus = useSetTicketStatus(orderId)
  const setTiming = useSetServeTiming(orderId)
  const setStation = useSetTicketStation()

  const run = async (work: Promise<unknown>, done: string, failed: string) => {
    try {
      await work
      toast.success(done)
      return true
    } catch (err) {
      toast.error(getApiErrorMessage(err, failed))
      return false
    }
  }

  const advance = (ticket: Ticket, status: TicketStatus) =>
    run(setStatus.mutateAsync({ id: ticket.id, status }), DONE_TEXT[status], 'Could not update the ticket')

  return {
    advance,
    /** Several tickets of one delivery. */
    serveAll: (tickets: Ticket[]) =>
      run(
        Promise.all(tickets.map((t) => setStatus.mutateAsync({ id: t.id, status: 'served' }))),
        DONE_TEXT.served,
        'Could not mark this as served',
      ),
    changeTiming: (ticket: Ticket, timing: ServeTiming) =>
      run(
        setTiming.mutateAsync({ id: ticket.id, timing }),
        timing === 'immediate' ? 'Going out as soon as it is ready' : 'Going out with the food',
        'Could not change when this is served',
      ),
    route: (ticket: Ticket, stationId: string, stationName: string) =>
      run(
        setStation.mutateAsync({ id: ticket.id, stationId }),
        `Sent to ${stationName}`,
        'Could not send the ticket there',
      ),
    cancel: async (ticket: Ticket) => {
      const ok = await confirm({
        title: `Cancel the ${ticket.station_name || 'unassigned'} part?`,
        description: 'The station stops working on it and it leaves the bill. This cannot be undone.',
        tone: 'destructive',
        confirmLabel: 'Cancel it',
        cancelLabel: 'Keep it',
      })
      if (ok) await advance(ticket, 'cancelled')
    },
    pending: setStatus.isPending || setTiming.isPending || setStation.isPending,
  }
}
