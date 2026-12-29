import type { Role, Staff, StaffStatus } from '@/features/staff/interfaces'

export const nameOf = (s: Pick<Staff, 'first_name' | 'last_name' | 'email'>) =>
  `${s.first_name} ${s.last_name}`.trim() || s.email

/** Removed people keep an account status of their own, so the removal wins. */
export const statusOfStaff = (s: Staff): StaffStatus => (s.deleted_at ? 'deleted' : s.status)

export const isOwner = (s: Pick<Staff, 'roles'>) =>
  s.roles.some((r) => r.is_system && r.name === 'Owner')

/**
 * Mirrors the server: nobody hands out a role that can do more than they can,
 * and only an owner makes another owner.
 */
export const canGrant = (role: Role, myPermissions: string[], iAmOwner: boolean) =>
  role.is_system && role.name === 'Owner'
    ? iAmOwner
    : (role.permissions ?? []).every((p) => myPermissions.includes(p))

export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

export const dateOnly = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { dateStyle: 'medium' })
