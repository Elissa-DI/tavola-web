/**
 * Centralized React Query key factory. Every useQuery/useMutation/invalidate
 * goes through here — no feature hand-writes a raw array key. One place to see
 * every cache entry a feature owns, and typo-proof invalidation.
 */
type ListFilters = Record<string, unknown> | object | undefined

const scoped = <T extends readonly unknown[]>(...parts: T) => parts

export const queryKeys = {
  me: scoped('me'),
  notifications: {
    all: scoped('notifications'),
    unread: scoped('notifications', 'unread'),
  },
  sessions: scoped('sessions'),
  mfa: scoped('mfa'),
  oauthIdentities: scoped('oauth-identities'),

  menu: {
    categories: scoped('menu', 'categories'),
    items: (filters?: ListFilters) => scoped('menu', 'items', filters),
    item: (id: string) => scoped('menu', 'item', id),
  },
  tables: {
    all: scoped('tables'),
    list: (filters?: ListFilters) => scoped('tables', filters),
    detail: (id: string) => scoped('tables', id),
  },
  stations: scoped('stations'),
  orders: {
    all: scoped('orders'),
    list: (filters?: ListFilters) => scoped('orders', filters),
    detail: (id: string) => scoped('orders', id),
    tickets: (filters?: ListFilters) => scoped('tickets', filters),
    myTickets: scoped('tickets', 'mine'),
    calls: scoped('calls'),
    myCalls: scoped('calls', 'mine'),
    availability: scoped('waiter-availability'),
  },
  invoices: {
    all: scoped('invoices'),
    list: (filters?: ListFilters) => scoped('invoices', filters),
    detail: (id: string) => scoped('invoices', id),
  },
  loyalty: {
    settings: scoped('loyalty', 'settings'),
    programs: scoped('loyalty', 'programs'),
    program: (id: string) => scoped('loyalty', 'program', id),
    promotions: scoped('loyalty', 'promotions'),
    guests: (filters?: ListFilters) => scoped('loyalty', 'guests', filters),
    guest: (id: string) => scoped('loyalty', 'guest', id),
  },
  staff: {
    users: (filters?: ListFilters) => scoped('users', filters),
    roles: scoped('roles'),
  },
  subscription: scoped('subscription'),

  // Public guest pages (QR).
  guest: {
    menu: (slug: string) => scoped('guest', 'menu', slug),
    table: (slug: string, code: string) => scoped('guest', 'table', slug, code),
  },

  // Platform (super-admin console).
  platform: {
    venues: (filters?: ListFilters) => scoped('platform', 'venues', filters),
    features: scoped('platform', 'features'),
    packages: scoped('platform', 'packages'),
    package: (id: string) => scoped('platform', 'package', id),
    subscriptions: (filters?: ListFilters) => scoped('platform', 'subscriptions', filters),
    venueSubscription: (id: string) => scoped('platform', 'venue-subscription', id),
    provisioning: (id: string) => scoped('platform', 'provisioning', id),
  },
} as const

export type QueryKeys = typeof queryKeys
