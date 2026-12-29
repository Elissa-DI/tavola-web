import {
  BellRing,
  CalendarClock,
  CalendarDays,
  ChefHat,
  ClipboardList,
  CreditCard,
  History,
  LayoutDashboard,
  ScrollText,
  Settings2,
  Sparkles,
  SquareKanban,
  Store,
  Table2,
  Users,
} from 'lucide-react'

import type { NavGroup } from './types'

/**
 * Static nav registry. Visibility is decided at render time by the user's
 * permissions (see access-control + AppSidebar), so an item a user can't reach
 * simply doesn't appear. A new module adds its entry here and a route file —
 * the shell picks it up automatically.
 */
export const navGroups: NavGroup[] = [
  {
    title: 'Operations',
    items: [
      { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard, exact: true },
      { title: 'Orders', url: '/orders', icon: ClipboardList },
      { title: 'Station Board', url: '/board', icon: SquareKanban },
      { title: 'Waiter Calls', url: '/calls', icon: BellRing },
      { title: 'Tables & Rooms', url: '/tables', icon: Table2 },
    ],
  },
  {
    title: 'Menu & Service',
    items: [
      { title: 'Menu', url: '/menu', icon: ScrollText },
      { title: 'Stations', url: '/stations', icon: ChefHat },
    ],
  },
  {
    title: 'Revenue',
    items: [
      { title: 'Invoices', url: '/invoices', icon: CreditCard },
      { title: 'Loyalty', url: '/loyalty', icon: Sparkles },
    ],
  },
  {
    title: 'Management',
    items: [
      { title: 'Staff & Roles', url: '/staff', icon: Users },
      { title: 'Shifts', url: '/shifts', icon: CalendarDays, exact: true },
      { title: 'My Shifts', url: '/shifts/mine', icon: CalendarClock },
      { title: 'Venue Settings', url: '/venue-settings', icon: Settings2 },
      { title: 'Subscription', url: '/subscription', icon: Store },
      { title: 'Audits', url: '/audits', icon: History },
    ],
  },
]
