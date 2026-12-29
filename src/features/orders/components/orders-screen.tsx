import { Link } from '@tanstack/react-router'
import { CircleDot, Flame, PackageCheck, Plus, Sun } from 'lucide-react'

import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { hasPermission } from '@/lib/access-control'
import { useCurrentUser, usePermissions } from '@/store/store.hooks'
import { useOrders } from '../hooks/use-orders'
import { isToday } from '../lib/format'
import { CallsScreen } from './calls-screen'
import { OrdersTable } from './orders-table'
import { ShiftSwitch } from './shift-switch'
import { DeliverSection, FloorPanel } from './waiter/floor-panel'

/** /orders: a work screen for waiters, an overview for whoever runs the floor. */
export function OrdersScreen() {
  const perms = usePermissions()
  const serves = hasPermission(perms, 'orders.create')
  return serves && !hasPermission(perms, 'stations.manage') ? (
    <WaiterHome />
  ) : (
    <OrdersOverview serves={serves} />
  )
}

function WaiterHome() {
  const user = useCurrentUser()
  const ordersQuery = useOrders()
  return (
    <div className="space-y-5">
      <PageHeader
        title={user?.first_name ? `Hello, ${user.first_name}` : 'Your tables'}
        description="Deliveries and calls come to you. There is nothing to accept."
        actions={
          <>
            <ShiftSwitch />
            <Button asChild className="hidden h-11 rounded-full px-6 text-base sm:inline-flex">
              <Link to="/orders/new">
                <Plus /> New order
              </Link>
            </Button>
          </>
        }
      />
      <Tabs defaultValue="now" className="space-y-5">
        <TabsList className="h-11 w-full sm:w-auto">
          <TabsTrigger value="now" className="h-9 flex-1 px-6">
            Now
          </TabsTrigger>
          <TabsTrigger value="all" className="h-9 flex-1 px-6">
            All orders
          </TabsTrigger>
        </TabsList>
        <TabsContent value="now">
          <FloorPanel />
        </TabsContent>
        <TabsContent value="all">
          <OrdersTable query={ordersQuery} />
        </TabsContent>
      </Tabs>
      {/* On a phone the main action stays under the thumb. */}
      <div className="sticky bottom-3 z-20 pb-[env(safe-area-inset-bottom)] sm:hidden">
        <Button asChild className="h-14 w-full rounded-full text-base shadow-lg [&_svg]:size-5">
          <Link to="/orders/new">
            <Plus /> New order
          </Link>
        </Button>
      </div>
    </div>
  )
}

function OrdersOverview({ serves }: { serves: boolean }) {
  const ordersQuery = useOrders()
  const orders = ordersQuery.data ?? []
  const count = (status: string) => orders.filter((o) => o.status === status).length

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders"
        description="Everything ordered, from the table to the bill."
        actions={
          serves ? (
            <>
              <ShiftSwitch />
              <Button asChild>
                <Link to="/orders/new">
                  <Plus /> New order
                </Link>
              </Button>
            </>
          ) : undefined
        }
      />

      <StatGrid
        loading={ordersQuery.isLoading}
        stats={[
          { label: 'New', value: count('open'), icon: CircleDot, accent: 'sky' },
          { label: 'Preparing', value: count('in_progress'), icon: Flame, accent: 'amber' },
          { label: 'Ready', value: count('ready'), icon: PackageCheck, accent: 'emerald' },
          {
            label: 'Placed today',
            value: orders.filter((o) => isToday(o.placed_at)).length,
            icon: Sun,
            accent: 'primary',
          },
        ]}
      />

      <Tabs defaultValue="orders" className="space-y-4">
        <TabsList>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="calls">Waiter calls</TabsTrigger>
          {serves && <TabsTrigger value="mine">My deliveries</TabsTrigger>}
        </TabsList>
        <TabsContent value="orders">
          <OrdersTable query={ordersQuery} />
        </TabsContent>
        <TabsContent value="calls">
          <CallsScreen embedded />
        </TabsContent>
        {serves && (
          <TabsContent value="mine">
            <DeliverSection />
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}
