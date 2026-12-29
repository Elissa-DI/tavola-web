import {
  keepPreviousData,
  type QueryKey,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import { consoleService, type UserAction } from '@/features/platform/api/console.service'
import type {
  PlatformSettings,
  PlatformUser,
  RoleUpdate,
  VenueTypeInput,
} from '@/features/platform/interfaces/console'
import { setPlatformProfile } from '@/features/platform/store/platform.slice'
import { queryKeys } from '@/lib/query-keys'
import { useAppDispatch } from '@/store/store.hooks'

const keys = queryKeys.platform

/** A mutation that refreshes the given cache entries, prefixes included. */
function useConsoleMutation<TVariables, TData>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  stale: readonly QueryKey[],
) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all(stale.map((queryKey) => qc.invalidateQueries({ queryKey }))),
  })
}

// ─── Venue users ────────────────────────────────────────────────────────────
export function useUsers(params: string, enabled = true) {
  return useQuery({
    queryKey: keys.users(params),
    queryFn: () => consoleService.listUsers(params),
    placeholderData: keepPreviousData,
    enabled,
  })
}
export const useUserSummary = () =>
  useQuery({ queryKey: keys.userSummary, queryFn: consoleService.userSummary })
export const useUser = (id: string) =>
  useQuery({ queryKey: keys.user(id), queryFn: () => consoleService.getUser(id) })
export const useUserSessions = (id: string) =>
  useQuery({ queryKey: keys.userSessions(id), queryFn: () => consoleService.userSessions(id) })

function useUserMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<PlatformUser>,
) {
  // What was done shows in the user's recent activity as well.
  return useConsoleMutation(mutationFn, [keys.allUsers, queryKeys.audits.all('platform')])
}
export const useRenameUser = (id: string) =>
  useUserMutation((body: { first_name: string; last_name: string }) =>
    consoleService.renameUser(id, body),
  )
export const useSuspendUser = (id: string) =>
  useUserMutation((suspended: boolean) => consoleService.suspendUser(id, suspended))
export const useLockUser = (id: string) =>
  useUserMutation((minutes: number) => consoleService.lockUser(id, minutes))
export const useUserAction = (id: string) =>
  useUserMutation((action: UserAction) => consoleService.userAction(id, action))
export const useDeleteUser = (id: string) =>
  useUserMutation(() => consoleService.deleteUser(id))
export const useRevokeUserSession = (id: string) =>
  useUserMutation((sessionId: string) => consoleService.revokeUserSession(id, sessionId))

// ─── Platform admins ────────────────────────────────────────────────────────
export const useAdmins = () =>
  useQuery({ queryKey: keys.admins, queryFn: consoleService.listAdmins })
export const useInviteAdmin = () =>
  useConsoleMutation(consoleService.inviteAdmin, [keys.admins])
export const useSuspendAdmin = (id: string) =>
  useConsoleMutation(
    (suspended: boolean) => consoleService.suspendAdmin(id, suspended),
    [keys.admins],
  )
export const useAdminAction = (id: string) =>
  useConsoleMutation(
    (action: 'logout' | 'unlock' | 'password-link') => consoleService.adminAction(id, action),
    [keys.admins],
  )
export const useDeleteAdmin = (id: string) =>
  useConsoleMutation(() => consoleService.deleteAdmin(id), [keys.admins])

export const useSetAdminPassword = () => useMutation({ mutationFn: consoleService.setPassword })

export function useUpdateMe() {
  const dispatch = useAppDispatch()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: consoleService.updateMe,
    onSuccess: (admin) => {
      dispatch(
        setPlatformProfile({ admin, mustChangePassword: admin.must_change_password }),
      )
      return qc.invalidateQueries({ queryKey: keys.admins })
    },
  })
}
export const useMySessions = () =>
  useQuery({ queryKey: keys.mySessions, queryFn: consoleService.mySessions })
export const useRevokeMySession = () =>
  useConsoleMutation(consoleService.revokeMySession, [keys.mySessions])
export const useRevokeMyOtherSessions = () =>
  useConsoleMutation(consoleService.revokeMyOtherSessions, [keys.mySessions])

// ─── Roles & permissions ────────────────────────────────────────────────────
export const usePermissionCatalog = () =>
  useQuery({ queryKey: keys.permissions, queryFn: consoleService.listPermissions })
export const useRoleTemplates = () =>
  useQuery({ queryKey: keys.roleTemplates, queryFn: consoleService.listRoleTemplates })
export const useUpdateRoleTemplate = () =>
  useConsoleMutation(
    ({ id, body }: { id: string; body: RoleUpdate }) =>
      consoleService.updateRoleTemplate(id, body),
    [keys.roleTemplates, keys.permissions],
  )
export const useApplyRoleTemplate = () =>
  useConsoleMutation(consoleService.applyRoleTemplate, [
    keys.roleTemplates,
    keys.allVenueRoles,
  ])
export const useVenueRoles = (venueId: string) =>
  useQuery({
    queryKey: keys.venueRoles(venueId),
    queryFn: () => consoleService.venueRoles(venueId),
  })
export const useUpdateVenueRole = (venueId: string) =>
  useConsoleMutation(
    ({ id, body }: { id: string; body: RoleUpdate }) =>
      consoleService.updateVenueRole(venueId, id, body),
    [keys.venueRoles(venueId), keys.roleTemplates],
  )

// ─── Settings, venue types, features ────────────────────────────────────────
export const useSettings = () =>
  useQuery({ queryKey: keys.settings, queryFn: consoleService.getSettings })
export function useUpdateSettings() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: PlatformSettings) => consoleService.updateSettings(body),
    onSuccess: (view) => qc.setQueryData(keys.settings, view),
  })
}

export const useVenueTypes = () =>
  useQuery({
    queryKey: keys.venueTypes,
    queryFn: consoleService.listVenueTypes,
    staleTime: 60_000,
  })
export const useSaveVenueType = (key?: string) =>
  useConsoleMutation(
    (body: VenueTypeInput) =>
      key ? consoleService.updateVenueType(key, body) : consoleService.createVenueType(body),
    [keys.venueTypes],
  )
export const useDeleteVenueType = () =>
  useConsoleMutation(consoleService.deleteVenueType, [keys.venueTypes])

export const useFeatureUsage = () =>
  useQuery({ queryKey: keys.featureUsage, queryFn: consoleService.featureUsage })

// ─── Venue lifecycle ────────────────────────────────────────────────────────
/** Everything that lists or counts venues. */
const venueKeys = [
  keys.venues(),
  keys.deletedVenues,
  keys.venueTypes,
  keys.allUsers,
  keys.featureUsage,
  keys.roleTemplates,
]
export const useUpdateVenue = (id: string) =>
  useConsoleMutation(
    (body: { name: string; venue_type: string }) => consoleService.updateVenue(id, body),
    venueKeys,
  )
export const useDeleteVenue = (id: string) =>
  useConsoleMutation(
    (body: { confirm_name: string; password: string }) => consoleService.deleteVenue(id, body),
    venueKeys,
  )
export const useDeletedVenues = () =>
  useQuery({ queryKey: keys.deletedVenues, queryFn: consoleService.listDeletedVenues })
export const useRestoreVenue = () =>
  useConsoleMutation(consoleService.restoreVenue, venueKeys)
