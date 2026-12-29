import { useNavigate } from '@tanstack/react-router'
import {
  Bell,
  ClipboardList,
  CreditCard,
  MonitorSmartphone,
  ScrollText,
  ShieldCheck,
  Table2,
  User,
  UserRound,
  Users,
} from 'lucide-react'
import { useMemo } from 'react'

import {
  GlobalSearch,
  type SearchGroup,
  type SearchResult,
} from '@/components/global-search'
import { useInvoices } from '@/features/invoices/hooks/use-invoices'
import { useGuests } from '@/features/loyalty/hooks/use-loyalty'
import { useItems } from '@/features/menu/hooks/use-menu'
import { useOrders } from '@/features/orders/hooks/use-orders'
import { orderCode } from '@/features/orders/lib/format'
import { useStaff } from '@/features/staff/hooks/use-staff'
import { useTables } from '@/features/tables/hooks/use-tables'
import { hasPermission, isPathAllowed } from '@/lib/access-control'
import { usePermissions } from '@/store/store.hooks'
import { navGroups } from './sidebar-data'

const PER_GROUP = 5

const ACCOUNT_PAGES = [
  { title: 'Notifications', url: '/notifications', icon: Bell },
  { title: 'Profile', url: '/settings/profile', icon: User },
  { title: 'Security', url: '/settings/security', icon: ShieldCheck },
  { title: 'Sessions', url: '/settings/sessions', icon: MonitorSmartphone },
]

/** The first few rows whose searchable text contains the query. */
function pick<T>(rows: T[] | undefined, query: string, text: (row: T) => string): T[] {
  const needle = query.toLowerCase()
  const found: T[] = []
  for (const row of rows ?? []) {
    if (text(row).toLowerCase().includes(needle)) found.push(row)
    if (found.length === PER_GROUP) break
  }
  return found
}

/**
 * The list endpoints return everything a venue has, so records are matched here
 * and share the listing pages' cache. Only lists the user may read are fetched.
 */
function useVenueRecords(query: string): { groups: SearchGroup[]; loading: boolean } {
  const perms = usePermissions()
  const navigate = useNavigate()
  const can = (perm: string) => query !== '' && hasPermission(perms, perm)

  const items = useItems(can('menu.view'))
  const orders = useOrders({}, can('orders.view'))
  const tables = useTables(can('tables.view'))
  const invoices = useInvoices({}, can('invoices.view'))
  const staff = useStaff(can('users.view'))
  const guests = useGuests(undefined, can('loyalty.view'))

  if (!query) return { groups: [], loading: false }

  const go = (to: string) => () => void navigate({ to })
  const groups: SearchGroup[] = [
    {
      heading: 'Menu',
      results: pick(items.data, query, (i) => `${i.name} ${i.description}`).map((i) => ({
        id: i.id,
        title: i.name,
        subtitle: i.description || undefined,
        icon: ScrollText,
        onSelect: go(`/menu/${i.id}`),
      })),
    },
    {
      heading: 'Orders',
      results: pick(
        orders.data,
        query,
        (o) => `${orderCode(o.id)} ${o.guest_name ?? ''} ${o.guest_phone ?? ''}`,
      ).map((o) => ({
        id: o.id,
        title: orderCode(o.id),
        subtitle: [o.guest_name, o.status.replace('_', ' ')].filter(Boolean).join(' · '),
        icon: ClipboardList,
        onSelect: go(`/orders/${o.id}`),
      })),
    },
    {
      heading: 'Tables',
      results: pick(tables.data, query, (t) => `${t.label} ${t.zone}`).map((t) => ({
        id: t.id,
        title: t.label,
        subtitle: [t.zone, `${t.seats} seats`].filter(Boolean).join(' · '),
        icon: Table2,
        onSelect: go('/tables'),
      })),
    },
    {
      heading: 'Invoices',
      results: pick(
        invoices.data,
        query,
        (i) => `${i.number} ${i.guest_name ?? ''} ${i.guest_email ?? ''}`,
      ).map((i) => ({
        id: i.id,
        title: i.number,
        subtitle: [i.guest_name, i.status].filter(Boolean).join(' · '),
        icon: CreditCard,
        onSelect: go(`/invoices/${i.id}`),
      })),
    },
    {
      heading: 'Staff',
      results: pick(
        staff.data,
        query,
        (u) => `${u.first_name} ${u.last_name} ${u.email}`,
      ).map((u) => ({
        id: u.id,
        title: [u.first_name, u.last_name].filter(Boolean).join(' ') || u.email,
        subtitle: u.email,
        icon: Users,
        onSelect: go(`/staff/${u.id}`),
      })),
    },
    {
      heading: 'Guests',
      results: pick(
        guests.data,
        query,
        (g) => `${g.name ?? ''} ${g.email ?? ''} ${g.phone ?? ''}`,
      ).map((g) => ({
        id: g.id,
        title: g.name || g.email || g.phone || 'Guest',
        subtitle: g.email || g.phone,
        icon: UserRound,
        onSelect: go('/loyalty'),
      })),
    },
  ]
  return {
    groups,
    loading: [items, orders, tables, invoices, staff, guests].some((q) => q.isLoading),
  }
}

export function PortalSearch() {
  const perms = usePermissions()
  const navigate = useNavigate()

  const pages = useMemo<SearchResult[]>(
    () =>
      [...navGroups.flatMap((g) => g.items), ...ACCOUNT_PAGES]
        .filter((page) => isPathAllowed(page.url, perms))
        .map((page) => ({
          id: page.url,
          title: page.title,
          icon: page.icon ?? ScrollText,
          onSelect: () => void navigate({ to: page.url }),
        })),
    [perms, navigate],
  )

  return (
    <GlobalSearch
      placeholder="Search pages, dishes, orders, guests…"
      pages={pages}
      useRecords={useVenueRecords}
    />
  )
}
