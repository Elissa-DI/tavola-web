import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { queryKeys } from '@/lib/query-keys'
import { staffService } from '@/features/staff/api/staff.service'
import type {
  CreateRoleRequest,
  CreateStaffRequest,
  SetStaffStatusRequest,
} from '@/features/staff/interfaces'

export function useStaff() {
  return useQuery({
    queryKey: queryKeys.staff.users(),
    queryFn: () => staffService.listStaff(),
  })
}

export function useRoles() {
  return useQuery({
    queryKey: queryKeys.staff.roles,
    queryFn: () => staffService.listRoles(),
  })
}

function useInvalidateStaff() {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: queryKeys.staff.users() })
}

export function useCreateStaff() {
  const invalidate = useInvalidateStaff()
  return useMutation({
    mutationFn: (body: CreateStaffRequest) => staffService.createStaff(body),
    onSuccess: () => invalidate(),
  })
}

export function useSetStaffStatus() {
  const invalidate = useInvalidateStaff()
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: SetStaffStatusRequest }) =>
      staffService.setStatus(id, body),
    onSuccess: () => invalidate(),
  })
}

export function useRemoveStaff() {
  const invalidate = useInvalidateStaff()
  return useMutation({
    mutationFn: (id: string) => staffService.remove(id),
    onSuccess: () => invalidate(),
  })
}

export function useCreateRole() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: CreateRoleRequest) => staffService.createRole(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.staff.roles }),
  })
}
