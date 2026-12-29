/**
 * Permission-based access control (PBAC), UI-side.
 *
 * Tavola bakes granular permission slugs (e.g. "menu.view", "orders.create")
 * into the venue JWT and returns them from GET /auth/me. The UI only *reflects*
 * what the backend enforces — this is never the security boundary. It drives
 * two things from ONE source of truth (SECTION_PERMISSIONS):
 *   1. which sidebar entries render, and
 *   2. the router guard that blocks navigation (closed-by-default).
 *
 * Read permissions straight from the store so this is callable from route
 * guards (non-React contexts), not just components.
 */
import { store } from '@/store/store'

// ─── Public / auth paths (no permission needed) ─────────────────────────────
export const PUBLIC_PATHS = [
  '/',
  '/about',
  '/pricing',
  '/contact',
  '/privacy',
  '/terms',
  '/help',
]

/** Guest pages opened from a table's QR code: /v/<venue-slug>[/t/<code>]. */
export const PUBLIC_PREFIXES = ['/v']

export const PUBLIC_AUTH_PATHS = [
  '/sign-in',
  '/forgot-password',
  '/reset-password',
  '/set-password',
  '/verify-email',
  '/mfa',
]

/** Authenticated paths any signed-in venue user may reach (no extra perm). */
export const BASE_AUTHENTICATED_PATHS = [
  '/dashboard',
  '/settings',
  '/settings/profile',
  '/settings/security',
  '/settings/sessions',
  '/notifications',
  '/shifts/mine',
  '/change-password',
  '/403',
]

/**
 * Section prefix → the permission(s) that unlock it. A user needs ANY one of
 * `anyOf`. Longest matching prefix wins. These mirror the backend's
 * RequirePermission gates (see tavola-backend internal/handler/router.go).
 */
export interface SectionPermissionRule {
  prefix: string
  anyOf: string[]
}

export const SECTION_PERMISSIONS: SectionPermissionRule[] = [
  { prefix: '/menu', anyOf: ['menu.view', 'menu.manage'] },
  { prefix: '/tables', anyOf: ['tables.view', 'tables.manage'] },
  { prefix: '/board', anyOf: ['stations.view'] },
  { prefix: '/stations', anyOf: ['stations.view', 'stations.manage'] },
  { prefix: '/orders', anyOf: ['orders.view', 'orders.create', 'orders.update'] },
  { prefix: '/calls', anyOf: ['orders.view', 'orders.update'] },
  { prefix: '/tickets', anyOf: ['orders.view', 'orders.update'] },
  { prefix: '/invoices', anyOf: ['invoices.view', 'invoices.manage'] },
  { prefix: '/loyalty', anyOf: ['loyalty.view', 'loyalty.configure'] },
  { prefix: '/staff', anyOf: ['users.view', 'users.manage', 'roles.view', 'roles.manage'] },
  { prefix: '/shifts', anyOf: ['shifts.view', 'shifts.manage'] },
  { prefix: '/venue-settings', anyOf: ['venue.view', 'venue.payment_timing'] },
  { prefix: '/subscription', anyOf: ['venue.view', 'venue.manage_modules'] },
  { prefix: '/reports', anyOf: ['reports.view'] },
  { prefix: '/audits', anyOf: ['audit.view'] },
]

// ─── Helpers ────────────────────────────────────────────────────────────────
export const normalizePath = (path: string | undefined | null): string => {
  if (!path) return ''
  return path.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/'
}

export const isPublicPath = (path: string): boolean => {
  const p = normalizePath(path)
  return PUBLIC_PATHS.includes(p) || PUBLIC_PREFIXES.some((x) => p.startsWith(`${x}/`))
}

export const isPublicAuthPath = (path: string): boolean => {
  const p = normalizePath(path)
  return PUBLIC_AUTH_PATHS.some((base) => p === base || p.startsWith(`${base}/`))
}

export const isPlatformPath = (path: string): boolean => {
  const p = normalizePath(path)
  return p === '/admin' || p.startsWith('/admin/')
}

export const hasPermission = (perms: string[], slug: string): boolean =>
  perms.includes(slug)

export const hasAnyPermission = (perms: string[], anyOf: string[]): boolean =>
  anyOf.length === 0 || anyOf.some((p) => perms.includes(p))

const matchesPrefix = (path: string, prefix: string): boolean =>
  path === prefix || path.startsWith(`${prefix}/`)

/**
 * Closed-by-default authorization for a venue-app path.
 * - base authenticated paths → always allowed when signed in
 * - a section-gated path      → allowed only with a matching permission
 * - anything else             → denied
 */
export const isPathAllowed = (path: string, perms: string[]): boolean => {
  const p = normalizePath(path)

  if (BASE_AUTHENTICATED_PATHS.some((base) => p === base || p.startsWith(`${base}/`))) {
    return true
  }

  // Longest matching section prefix decides.
  const rule = [...SECTION_PERMISSIONS]
    .filter((r) => matchesPrefix(p, r.prefix))
    .sort((a, b) => b.prefix.length - a.prefix.length)[0]

  if (rule) return hasAnyPermission(perms, rule.anyOf)

  // Unknown app path — deny (fail-safe). Real routes are listed above.
  return false
}

/**
 * The page someone works from. Kitchen and bar staff cook from the station
 * board, waiters serve from the orders page, everyone else gets the dashboard.
 */
export const homePath = (perms: string[]): '/board' | '/orders' | '/dashboard' => {
  if (hasPermission(perms, 'stations.manage')) return '/dashboard'
  if (hasPermission(perms, 'orders.create')) return '/orders'
  if (hasPermission(perms, 'stations.view') && hasPermission(perms, 'orders.update')) return '/board'
  return '/dashboard'
}

/** Read permissions from the store (safe outside React). */
export const getStoredPermissions = (): string[] => {
  try {
    return store.getState().auth.permissions ?? []
  } catch {
    return []
  }
}
