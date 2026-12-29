/**
 * Staff & roles contracts — mirrored from the Go backend (tavola-backend
 * internal/domain/user.go and internal/domain/permissions.go).
 */

export interface StaffRole {
  id: string
  name: string
  is_system: boolean
}

export type StaffStatus = 'active' | 'invited' | 'disabled' | 'deleted' | string

export interface Staff {
  id: string
  venue_id: string
  email: string
  first_name: string
  last_name: string
  status: StaffStatus
  must_change_password: boolean
  mfa_enabled: boolean
  email_verified: boolean
  invited_by?: string
  created_at: string
  updated_at: string
  /** Set once the person has been removed from the venue. */
  deleted_at?: string | null
  roles: StaffRole[]
  /** The switch that lets orders and calls reach them. */
  on_shift: boolean
  last_sign_in_at?: string
}

/** One person, with what the viewer may see: devices for people who manage
 *  staff, recent changes for people who may read the audit trail. */
export interface StaffDetail extends Staff {
  sessions: StaffSession[]
  activity: StaffActivity[]
}

export interface StaffSession {
  id: string
  user_agent: string
  ip: string
  created_at: string
  expires_at: string
}

export interface StaffActivity {
  action: string
  path: string
  status: number
  created_at: string
}

export interface UpdateStaffRequest {
  first_name?: string
  last_name?: string
  role_ids?: string[]
}

export interface Role {
  id: string
  venue_id: string
  name: string
  description: string
  is_system: boolean
  permissions?: string[]
  created_at: string
  updated_at: string
}

export interface CreateStaffRequest {
  email: string
  first_name?: string
  last_name?: string
  role_ids?: string[]
}

export interface SetStaffStatusRequest {
  status: 'active' | 'disabled'
}

export interface CreateRoleRequest {
  name: string
  description?: string
  permissions: string[]
}

/**
 * PermissionCatalog mirrors tavola-backend internal/domain/permissions.go.
 * Grouped by resource for display when composing a role. Slugs are authoritative
 * — never invent new ones here.
 */
export interface PermissionGroup {
  resource: string
  label: string
  permissions: { code: string; description: string }[]
}

export const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    resource: 'venue',
    label: 'Venue',
    permissions: [
      { code: 'venue.view', description: 'View venue profile and settings' },
      { code: 'venue.edit', description: 'Edit venue profile and settings' },
      { code: 'venue.manage_modules', description: 'Enable or disable feature modules' },
    ],
  },
  {
    resource: 'users',
    label: 'Staff',
    permissions: [
      { code: 'users.view', description: 'View staff users' },
      { code: 'users.manage', description: 'Create, update and disable staff users' },
    ],
  },
  {
    resource: 'roles',
    label: 'Roles',
    permissions: [
      { code: 'roles.view', description: 'View roles' },
      { code: 'roles.manage', description: 'Create and edit roles and their permissions' },
    ],
  },
  {
    resource: 'shifts',
    label: 'Shifts',
    permissions: [
      { code: 'shifts.view', description: 'View the shift roster and who worked' },
      { code: 'shifts.manage', description: 'Plan shifts and assign staff to them' },
    ],
  },
  {
    resource: 'menu',
    label: 'Menu',
    permissions: [
      { code: 'menu.view', description: 'View the menu' },
      { code: 'menu.manage', description: 'Create and edit menu items' },
    ],
  },
  {
    resource: 'tables',
    label: 'Tables',
    permissions: [
      { code: 'tables.view', description: 'View tables' },
      { code: 'tables.manage', description: 'Create and edit tables' },
    ],
  },
  {
    resource: 'orders',
    label: 'Orders',
    permissions: [
      { code: 'orders.view', description: 'View orders' },
      { code: 'orders.create', description: 'Create orders' },
      { code: 'orders.update', description: 'Update order and ticket status' },
      { code: 'orders.cancel', description: 'Cancel orders' },
    ],
  },
  {
    resource: 'stations',
    label: 'Stations',
    permissions: [
      { code: 'stations.view', description: 'View service stations' },
      { code: 'stations.manage', description: 'Create and edit service stations' },
    ],
  },
  {
    resource: 'invoices',
    label: 'Invoices',
    permissions: [
      { code: 'invoices.view', description: 'View invoices' },
      { code: 'invoices.manage', description: 'Create and settle invoices' },
      { code: 'invoices.refund', description: 'Issue refunds' },
    ],
  },
  {
    resource: 'reviews',
    label: 'Reviews',
    permissions: [
      { code: 'reviews.view', description: 'View reviews' },
      { code: 'reviews.respond', description: 'Respond to reviews' },
    ],
  },
  {
    resource: 'loyalty',
    label: 'Loyalty',
    permissions: [
      { code: 'loyalty.view', description: 'View loyalty data' },
      { code: 'loyalty.configure', description: 'Configure loyalty, treats and rewards' },
    ],
  },
  {
    resource: 'reports',
    label: 'Reports',
    permissions: [{ code: 'reports.view', description: 'View reports and analytics' }],
  },
  {
    resource: 'notifications',
    label: 'Notifications',
    permissions: [
      { code: 'notifications.view', description: 'View notifications' },
      { code: 'notifications.send', description: 'Send notifications' },
    ],
  },
  {
    resource: 'audit',
    label: 'Audit',
    permissions: [{ code: 'audit.view', description: 'View the audit trail' }],
  },
  {
    resource: 'subscription',
    label: 'Subscription',
    permissions: [
      { code: 'subscription.manage', description: 'Manage subscription and billing' },
    ],
  },
]
