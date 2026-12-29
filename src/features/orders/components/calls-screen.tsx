import { useMemo } from 'react'
import { BellRing, CheckCheck, Footprints } from 'lucide-react'
import { toast } from 'sonner'

import { DataTable } from '@/components/data-table'
import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { getApiErrorMessage } from '@/lib/api-error'
import { hasPermission } from '@/lib/access-control'
import { usePermissions } from '@/store/store.hooks'
import {
  useAcknowledgeCall,
  useCalls,
  useResolveCall,
} from '../hooks/use-orders'
import type { WaiterCall } from '../interfaces'
import { tableTitle } from '../lib/format'
import { callColumns } from '../table/call-columns'
import { CALL_SORTS, callFilters } from '../table/order-filters'

interface Props {
  /** When embedded in another screen (e.g. Orders), hide the PageHeader. */
  embedded?: boolean
}

/** The waiter-call queue as a v2 listing. Used by /calls and the Orders tab. */
export function CallsScreen({ embedded = false }: Props) {
  const perms = usePermissions()
  const canManage = hasPermission(perms, 'orders.update')

  const callsQuery = useCalls(true)
  const acknowledge = useAcknowledgeCall()
  const resolve = useResolveCall()
  const calls = useMemo(() => callsQuery.data ?? [], [callsQuery.data])
  const filters = useMemo(() => callFilters(calls), [calls])

  const pending = calls.filter((c) => c.status === 'pending').length
  const acknowledged = calls.filter((c) => c.status === 'acknowledged').length
  const resolved = calls.filter((c) => c.status === 'resolved').length

  const onAcknowledge = async (call: WaiterCall) => {
    try {
      await acknowledge.mutateAsync(call.id)
      toast.success(`On the way to ${tableTitle(call.table_label)}`)
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not update the call'))
    }
  }

  const onResolve = async (call: WaiterCall) => {
    try {
      await resolve.mutateAsync(call.id)
      toast.success(`${tableTitle(call.table_label)} is taken care of`)
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not close the call'))
    }
  }

  const columns = useMemo(
    () =>
      callColumns({
        canManage,
        acknowledging: acknowledge.isPending,
        resolving: resolve.isPending,
        onAcknowledge,
        onResolve,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [canManage, acknowledge.isPending, resolve.isPending],
  )

  return (
    <div className="space-y-6">
      {!embedded && (
        <PageHeader
          title="Waiter calls"
          description="Guests calling for service from their table QR code."
        />
      )}

      <StatGrid
        loading={callsQuery.isLoading}
        columns={3}
        stats={[
          { label: 'Waiting', value: pending, icon: BellRing, accent: 'rose' },
          { label: 'On the way', value: acknowledged, icon: Footprints, accent: 'amber' },
          { label: 'Done', value: resolved, icon: CheckCheck, accent: 'emerald' },
        ]}
      />

      <DataTable
        columns={columns}
        data={calls}
        loading={callsQuery.isLoading}
        searchColumn="table"
        searchPlaceholder="Search a table, note or waiter"
        filters={filters}
        sorts={CALL_SORTS}
        emptyState={
          <div className="flex h-40 flex-col items-center justify-center gap-1 text-sm text-muted-foreground">
            <BellRing className="h-6 w-6" />
            {callsQuery.isError
              ? getApiErrorMessage(callsQuery.error, 'Could not load waiter calls')
              : 'No table has called yet.'}
          </div>
        }
      />
    </div>
  )
}
