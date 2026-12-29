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
  accountProfile: scoped('account', 'profile'),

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
  stationStaff: scoped('station-staff'),
  starter: (kind: string) => scoped('starter', kind),
  orders: {
    all: scoped('orders'),
    list: (filters?: ListFilters) => scoped('orders', filters),
    detail: (id: string) => scoped('orders', id),
    tickets: (filters?: ListFilters) => scoped('tickets', filters),
    /** Prefix of every ticket list, the board and my deliveries. */
    allTickets: scoped('tickets'),
    myTickets: scoped('tickets', 'mine'),
    board: scoped('tickets', 'board'),
    calls: scoped('calls'),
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
    /** Prefix of every staff list and staff page. */
    everyone: scoped('users'),
    users: (filters?: ListFilters) => scoped('users', filters),
    person: (id: string) => scoped('users', 'person', id),
    roles: scoped('roles'),
  },
  shifts: {
    all: scoped('shifts'),
    roster: (week?: string) => scoped('shifts', 'roster', week),
    attendance: scoped('shifts', 'attendance'),
    person: (id: string) => scoped('shifts', 'person', id),
    mine: scoped('shifts', 'mine'),
  },
  subscription: scoped('subscription'),
  venueSettings: scoped('venue-settings'),
  billing: {
    all: scoped('billing'),
    plans: scoped('billing', 'plans'),
    quote: (packageKey: string, cycle: string) => scoped('billing', 'quote', packageKey, cycle),
    payments: scoped('billing', 'payments'),
  },

  // Public guest pages (QR).
  guest: {
    menu: (slug: string) => scoped('guest', 'menu', slug),
    table: (slug: string, code: string) => scoped('guest', 'table', slug, code),
    order: (slug: string, token: string) => scoped('guest', 'order', slug, token),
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
    deletedVenues: scoped('platform', 'deleted-venues'),
    /** Prefix of every venue's roles. */
    allVenueRoles: scoped('platform', 'venue-roles'),
    venueRoles: (id: string) => scoped('platform', 'venue-roles', id),
    venueTypes: scoped('platform', 'venue-types'),
    featureUsage: scoped('platform', 'feature-usage'),
    /** Prefix of every user listing, user page and user figure. */
    allUsers: scoped('platform', 'users'),
    users: (filters?: string) => scoped('platform', 'users', 'list', filters),
    userSummary: scoped('platform', 'users', 'summary'),
    user: (id: string) => scoped('platform', 'users', 'one', id),
    userSessions: (id: string) => scoped('platform', 'users', 'sessions', id),
    admins: scoped('platform', 'admins'),
    mySessions: scoped('platform', 'my-sessions'),
    permissions: scoped('platform', 'permissions'),
    roleTemplates: scoped('platform', 'role-templates'),
    settings: scoped('platform', 'settings'),
  },

  /** The audit trail: `platform` reads every venue, `venue` only its own. */
  audits: {
    all: (source: 'platform' | 'venue') => scoped(source, 'audits'),
    list: (source: 'platform' | 'venue', filters: string) =>
      scoped(source, 'audits', 'list', filters),
    stats: (source: 'platform' | 'venue', filters: string) =>
      scoped(source, 'audits', 'stats', filters),
    actions: (source: 'platform' | 'venue') => scoped(source, 'audits', 'actions'),
  },
  notice: scoped('platform-notice'),
} as const

export type QueryKeys = typeof queryKeys
