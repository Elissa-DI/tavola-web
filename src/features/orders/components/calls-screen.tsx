import { useMemo } from 'react'
import { BellRing, Check, HandPlatter } from 'lucide-react'
import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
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
import { callColumns } from '../table/call-columns'

interface Props {
  /** When embedded in another screen (e.g. Orders), hide the PageHeader. */
  embedded?: boolean
}

/** The waiter-call queue as a v2 listing. Used by /calls and the Orders tab. */
export function CallsScreen({ embedded = false }: Props) {
  const perms = usePermissions()
  const canManage = hasPermission(perms, 'orders.update')
  const confirm = useConfirm()

  const callsQuery = useCalls(true)
  const acknowledge = useAcknowledgeCall()
  const resolve = useResolveCall()
  const calls = callsQuery.data ?? []

  const pending = calls.filter((c) => c.status === 'pending').length
  const acknowledged = calls.filter((c) => c.status === 'acknowledged').length
  const resolved = calls.filter((c) => c.status === 'resolved').length

  const onAcknowledge = async (call: WaiterCall) => {
    try {
      await acknowledge.mutateAsync(call.id)
      toast.success('Call acknowledged')
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not acknowledge the call'))
    }
  }

  const onResolve = async (call: WaiterCall) => {
    const ok = await confirm({
      title: `Resolve call from ${call.table_label || 'this table'}?`,
      description: 'Mark this waiter call as handled.',
      confirmLabel: 'Resolve',
    })
    if (!ok) return
    try {
      await resolve.mutateAsync(call.id)
      toast.success('Call resolved')
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not resolve the call'))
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
          { label: 'Pending', value: pending, icon: BellRing, accent: 'rose' },
          { label: 'Acknowledged', value: acknowledged, icon: Check, accent: 'amber' },
          { label: 'Resolved', value: resolved, icon: HandPlatter, accent: 'emerald' },
        ]}
      />

      <DataTable
        columns={columns}
        data={calls}
        loading={callsQuery.isLoading}
        searchColumn="table_label"
        searchPlaceholder="Search by table…"
        emptyState={
          <div className="flex h-40 flex-col items-center justify-center gap-1 text-sm text-muted-foreground">
            <HandPlatter className="h-6 w-6" />
            {callsQuery.isError
              ? getApiErrorMessage(callsQuery.error, 'Could not load waiter calls')
              : 'No waiter calls yet.'}
          </div>
        }
      />
    </div>
  )
}
