import { useMemo } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import {
  CircleDot,
  Flame,
  PackageCheck,
  Plus,
  ReceiptText,
  Sun,
} from 'lucide-react'
import { toast } from 'sonner'

import { DataTable } from '@/components/data-table'
import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useTables } from '@/features/tables'
import { getApiErrorMessage } from '@/lib/api-error'
import { hasPermission } from '@/lib/access-control'
import { usePermissions } from '@/store/store.hooks'
import {
  useOrders,
  useSetWaiterAvailability,
  useWaiterAvailability,
} from '../hooks/use-orders'
import { isToday } from '../lib/format'
import { orderColumns } from '../table/order-columns'
import { CallsScreen } from './calls-screen'
import { MyQueuePanel } from './my-queue-panel'

export function OrdersScreen() {
  const perms = usePermissions()
  const canCreate = hasPermission(perms, 'orders.create')
  const canUpdate = hasPermission(perms, 'orders.update')
  const navigate = useNavigate()

  const ordersQuery = useOrders()
  const tablesQuery = useTables()
  const onShift = useWaiterAvailability(canUpdate)
  const setAvailability = useSetWaiterAvailability()

  const orders = ordersQuery.data ?? []
  const tables = tablesQuery.data

  const tableLabel = useMemo(() => {
    const map = new Map((tables ?? []).map((t) => [t.id, t.label]))
    return (id?: string | null) => (id ? (map.get(id) ?? 'Table') : '—')
  }, [tables])

  const openCount = orders.filter((o) => o.status === 'open').length
  const preparingCount = orders.filter((o) => o.status === 'in_progress').length
  const readyCount = orders.filter((o) => o.status === 'ready').length
  const todayCount = orders.filter((o) => isToday(o.placed_at)).length

  const columns = useMemo(() => orderColumns({ tableLabel }), [tableLabel])

  const onToggleAvailability = async (next: boolean) => {
    try {
      await setAvailability.mutateAsync(next)
      toast.success(next ? 'You are on shift' : 'You are off shift')
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not update availability'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders"
        description="Dine-in, takeaway and remote orders with station tickets and waiter dispatch."
        actions={
          <div className="flex items-center gap-4">
            {canUpdate && onShift.isLoading && <Skeleton className="h-6 w-24" />}
            {canUpdate && onShift.data !== undefined && (
              <div className="flex items-center gap-2">
                <Switch
                  id="waiter-availability"
                  checked={onShift.data}
                  onCheckedChange={onToggleAvailability}
                  disabled={setAvailability.isPending}
                />
                <Label htmlFor="waiter-availability" className="cursor-pointer text-sm">
                  On shift
                </Label>
              </div>
            )}
            {canCreate && (
              <Button asChild>
                <Link to="/orders/new">
                  <Plus className="h-4 w-4" /> New order
                </Link>
              </Button>
            )}
          </div>
        }
      />

      <StatGrid
        loading={ordersQuery.isLoading}
        stats={[
          { label: 'Open', value: openCount, icon: CircleDot, accent: 'sky' },
          { label: 'Preparing', value: preparingCount, icon: Flame, accent: 'amber' },
          { label: 'Ready', value: readyCount, icon: PackageCheck, accent: 'emerald' },
          { label: 'Today', value: todayCount, icon: Sun, accent: 'primary' },
        ]}
      />

      <Tabs defaultValue="orders" className="space-y-4">
        <TabsList>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="calls">Waiter calls</TabsTrigger>
          {canUpdate && <TabsTrigger value="queue">My queue</TabsTrigger>}
        </TabsList>

        <TabsContent value="orders">
          <DataTable
            columns={columns}
            data={orders}
            loading={ordersQuery.isLoading}
            searchColumn="code"
            searchPlaceholder="Search orders…"
            onRowClick={(order) =>
              navigate({ to: '/orders/$orderId', params: { orderId: order.id } })
            }
            emptyState={
              <div className="flex h-40 flex-col items-center justify-center gap-1 text-sm text-muted-foreground">
                <ReceiptText className="h-6 w-6" />
                {ordersQuery.isError
                  ? getApiErrorMessage(ordersQuery.error, 'Could not load orders')
                  : 'No orders yet.'}
              </div>
            }
          />
        </TabsContent>

        <TabsContent value="calls">
          <CallsScreen embedded />
        </TabsContent>

        {canUpdate && (
          <TabsContent value="queue">
            <MyQueuePanel />
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}
