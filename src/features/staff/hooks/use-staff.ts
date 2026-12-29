import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { statusOf } from '@/lib/api-error'
import { queryKeys } from '@/lib/query-keys'
import { staffService } from '@/features/staff/api/staff.service'
import type {
  CreateRoleRequest,
  CreateStaffRequest,
  SetStaffStatusRequest,
  UpdateStaffRequest,
} from '@/features/staff/interfaces'

export function useStaff(enabled = true) {
  return useQuery({
    queryKey: queryKeys.staff.users(),
    queryFn: () => staffService.listStaff(),
    enabled,
  })
}

/** The staff list, with removed people when asked for. */
export function useStaffDirectory(removed: boolean, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.staff.users(removed ? { removed } : undefined),
    queryFn: () => staffService.listStaff(removed),
    enabled,
  })
}

export function useStaffPerson(id: string) {
  return useQuery({
    queryKey: queryKeys.staff.person(id),
    queryFn: () => staffService.getStaff(id),
    retry: (count, error) => statusOf(error) !== 404 && count < 2,
  })
}

export function useRoles(enabled = true) {
  return useQuery({
    queryKey: queryKeys.staff.roles,
    queryFn: () => staffService.listRoles(),
    enabled,
  })
}

/** Changing a person can also change who is on the roster. */
function useStaffMutation<V>(mutationFn: (v: V) => Promise<void>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.staff.everyone })
      void qc.invalidateQueries({ queryKey: queryKeys.shifts.all })
    },
  })
}

export const useCreateStaff = () =>
  useStaffMutation((body: CreateStaffRequest) => staffService.createStaff(body))
export const useUpdateStaff = () =>
  useStaffMutation(({ id, body }: { id: string; body: UpdateStaffRequest }) =>
    staffService.updateStaff(id, body),
  )
export const useSetStaffStatus = () =>
  useStaffMutation(({ id, body }: { id: string; body: SetStaffStatusRequest }) =>
    staffService.setStatus(id, body),
  )
export const useRemoveStaff = () => useStaffMutation((id: string) => staffService.remove(id))
export const useRestoreStaff = () => useStaffMutation((id: string) => staffService.restore(id))
export const useForceLogout = () => useStaffMutation((id: string) => staffService.forceLogout(id))
export const useResendInvite = () => useStaffMutation((id: string) => staffService.resendInvite(id))

export function useCreateRole() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: CreateRoleRequest) => staffService.createRole(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.staff.roles }),
  })
}
