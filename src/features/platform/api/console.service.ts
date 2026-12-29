import type { AxiosRequestConfig } from 'axios'

import { publicAPI } from '@/config/axios.config'
import type { Page } from '@/features/audit/interfaces'
import type { ApiEnvelope } from '@/features/auth/interfaces'
import type { PlatformAdmin, PlatformVenue } from '@/features/platform/interfaces'
import type {
  ConsoleSession,
  DeletedVenue,
  FeatureUsage,
  PermissionInfo,
  PlatformAdminRow,
  PlatformSettings,
  PlatformUser,
  RoleTemplate,
  RoleUpdate,
  SettingsView,
  UserSummary,
  VenueRole,
  VenueTypeDef,
  VenueTypeInput,
} from '@/features/platform/interfaces/console'
import { platformAPI } from './platform-client'
import { unwrap } from './unwrap'

async function call<T>(
  method: NonNullable<AxiosRequestConfig['method']>,
  url: string,
  data?: unknown,
): Promise<T> {
  const res = await platformAPI.request<ApiEnvelope<T>>({ method, url, data })
  return unwrap(res.data)
}

export type UserAction = 'unlock' | 'logout' | 'password-link' | 'reset-mfa' | 'restore'

/** Users, admins, roles, settings, venue types and venue lifecycle. */
export const consoleService = {
  // ── Venue users ───────────────────────────────────────────────────────────
  async listUsers(params: string): Promise<Page<PlatformUser>> {
    const res = await platformAPI.get<{ data: PlatformUser[]; pagination: { total: number } }>(
      `/users?${params}`,
    )
    return { rows: res.data.data, total: res.data.pagination.total }
  },
  userSummary: () => call<UserSummary>('GET', '/users/summary'),
  getUser: (id: string) => call<PlatformUser>('GET', `/users/${id}`),
  renameUser: (id: string, body: { first_name: string; last_name: string }) =>
    call<PlatformUser>('PATCH', `/users/${id}`, body),
  suspendUser: (id: string, suspended: boolean) =>
    call<PlatformUser>('PATCH', `/users/${id}/status`, { suspended }),
  lockUser: (id: string, minutes: number) =>
    call<PlatformUser>('POST', `/users/${id}/lock`, { minutes }),
  userAction: (id: string, action: UserAction) =>
    call<PlatformUser>('POST', `/users/${id}/${action}`),
  deleteUser: (id: string) => call<PlatformUser>('DELETE', `/users/${id}`),
  userSessions: (id: string) => call<ConsoleSession[]>('GET', `/users/${id}/sessions`),
  revokeUserSession: (id: string, sessionId: string) =>
    call<PlatformUser>('DELETE', `/users/${id}/sessions/${sessionId}`),

  // ── Platform admins ───────────────────────────────────────────────────────
  listAdmins: () => call<PlatformAdminRow[]>('GET', '/admins'),
  inviteAdmin: (body: { name: string; email: string }) =>
    call<PlatformAdmin>('POST', '/admins', body),
  suspendAdmin: (id: string, suspended: boolean) =>
    call<unknown>('PATCH', `/admins/${id}/status`, { suspended }),
  adminAction: (id: string, action: 'logout' | 'unlock' | 'password-link') =>
    call<unknown>('POST', `/admins/${id}/${action}`),
  deleteAdmin: (id: string) => call<unknown>('DELETE', `/admins/${id}`),

  /** Consumes the link an invited admin got by email. */
  async setPassword(body: { token: string; new_password: string }): Promise<void> {
    await publicAPI.post('/platform/auth/set-password', body)
  },
  updateMe: (name: string) => call<PlatformAdmin>('PATCH', '/auth/me', { name }),
  mySessions: () => call<ConsoleSession[]>('GET', '/auth/sessions'),
  revokeMySession: (id: string) => call<unknown>('DELETE', `/auth/sessions/${id}`),
  revokeMyOtherSessions: () => call<unknown>('DELETE', '/auth/sessions'),

  // ── Roles & permissions ───────────────────────────────────────────────────
  listPermissions: () => call<PermissionInfo[]>('GET', '/permissions'),
  listRoleTemplates: () => call<RoleTemplate[]>('GET', '/role-templates'),
  updateRoleTemplate: (id: string, body: RoleUpdate) =>
    call<RoleTemplate>('PUT', `/role-templates/${id}`, body),
  applyRoleTemplate: (id: string) =>
    call<{ roles_changed: number; sessions: number }>('POST', `/role-templates/${id}/apply`),
  venueRoles: (venueId: string) => call<VenueRole[]>('GET', `/venues/${venueId}/roles`),
  updateVenueRole: (venueId: string, roleId: string, body: RoleUpdate) =>
    call<unknown>('PUT', `/venues/${venueId}/roles/${roleId}`, body),

  // ── Settings, venue types, features ───────────────────────────────────────
  getSettings: () => call<SettingsView>('GET', '/settings'),
  updateSettings: (body: PlatformSettings) => call<SettingsView>('PUT', '/settings', body),
  listVenueTypes: () => call<VenueTypeDef[]>('GET', '/venue-types'),
  createVenueType: (body: VenueTypeInput) => call<VenueTypeDef>('POST', '/venue-types', body),
  updateVenueType: (key: string, body: VenueTypeInput) =>
    call<VenueTypeDef>('PUT', `/venue-types/${key}`, body),
  deleteVenueType: (key: string) => call<unknown>('DELETE', `/venue-types/${key}`),
  featureUsage: () => call<FeatureUsage[]>('GET', '/features/usage'),

  // ── Venue lifecycle ───────────────────────────────────────────────────────
  updateVenue: (id: string, body: { name: string; venue_type: string }) =>
    call<PlatformVenue>('PUT', `/venues/${id}`, body),
  deleteVenue: (id: string, body: { confirm_name: string; password: string }) =>
    call<DeletedVenue>('DELETE', `/venues/${id}`, body),
  listDeletedVenues: () => call<DeletedVenue[]>('GET', '/venues/deleted'),
  restoreVenue: (id: string) => call<PlatformVenue>('POST', `/venues/${id}/restore`),
}
