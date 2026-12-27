import { authorizedAPI } from '@/config/axios.config'
import type { ApiEnvelope } from '@/features/auth/interfaces'
import type {
  CreateRoleRequest,
  CreateStaffRequest,
  Role,
  SetStaffStatusRequest,
  Staff,
} from '@/features/staff/interfaces'

function unwrap<T>(data: ApiEnvelope<T>): T {
  return (data?.data ?? ({} as T)) as T
}

export const staffService = {
  async listStaff(): Promise<Staff[]> {
    const res = await authorizedAPI.get<ApiEnvelope<Staff[]>>('/users')
    return unwrap(res.data) ?? []
  },

  async createStaff(body: CreateStaffRequest): Promise<Staff> {
    const res = await authorizedAPI.post<ApiEnvelope<Staff>>('/users', body)
    return unwrap(res.data)
  },

  async setStatus(id: string, body: SetStaffStatusRequest): Promise<void> {
    await authorizedAPI.patch(`/users/${id}/status`, body)
  },

  async remove(id: string): Promise<void> {
    await authorizedAPI.delete(`/users/${id}`)
  },

  async listRoles(): Promise<Role[]> {
    const res = await authorizedAPI.get<ApiEnvelope<Role[]>>('/roles')
    return unwrap(res.data) ?? []
  },

  async createRole(body: CreateRoleRequest): Promise<Role> {
    const res = await authorizedAPI.post<ApiEnvelope<Role>>('/roles', body)
    return unwrap(res.data)
  },
}
