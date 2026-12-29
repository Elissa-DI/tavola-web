import {
  Boxes,
  Building2,
  CreditCard,
  History,
  LayoutDashboard,
  type LucideIcon,
  Puzzle,
  Settings,
  Shapes,
  ShieldCheck,
  Trash2,
  UserCog,
  UserRound,
  Users,
} from 'lucide-react'

export interface ConsolePage {
  title: string
  to:
    | '/admin'
    | '/admin/venues'
    | '/admin/venues/deleted'
    | '/admin/users'
    | '/admin/subscriptions'
    | '/admin/packages'
    | '/admin/features'
    | '/admin/venue-types'
    | '/admin/admins'
    | '/admin/roles'
    | '/admin/audits'
    | '/admin/settings'
    | '/admin/profile'
  icon: LucideIcon
}

export const NAV_GROUPS: { title: string; items: ConsolePage[] }[] = [
  {
    title: 'Platform',
    items: [{ title: 'Overview', to: '/admin', icon: LayoutDashboard }],
  },
  {
    title: 'Customers',
    items: [
      { title: 'Venues', to: '/admin/venues', icon: Building2 },
      { title: 'Users', to: '/admin/users', icon: Users },
      { title: 'Subscriptions', to: '/admin/subscriptions', icon: CreditCard },
    ],
  },
  {
    title: 'Catalog',
    items: [
      { title: 'Packages', to: '/admin/packages', icon: Boxes },
      { title: 'Features', to: '/admin/features', icon: Puzzle },
      { title: 'Venue types', to: '/admin/venue-types', icon: Shapes },
    ],
  },
  {
    title: 'Administration',
    items: [
      { title: 'Platform admins', to: '/admin/admins', icon: ShieldCheck },
      { title: 'Roles & permissions', to: '/admin/roles', icon: UserCog },
      { title: 'Audits', to: '/admin/audits', icon: History },
      { title: 'Settings', to: '/admin/settings', icon: Settings },
    ],
  },
]

/** Pages the search offers next to the ones in the sidebar. */
export const OTHER_PAGES: ConsolePage[] = [
  { title: 'Deleted venues', to: '/admin/venues/deleted', icon: Trash2 },
  { title: 'Your profile', to: '/admin/profile', icon: UserRound },
]
