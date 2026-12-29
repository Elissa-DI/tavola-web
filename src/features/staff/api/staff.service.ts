import { authorizedAPI } from '@/config/axios.config'
import type { ApiEnvelope } from '@/features/auth/interfaces'
import type {
  CreateRoleRequest,
  CreateStaffRequest,
  Role,
  SetStaffStatusRequest,
  Staff,
  StaffDetail,
  UpdateStaffRequest,
} from '@/features/staff/interfaces'

function unwrap<T>(data: ApiEnvelope<T>): T {
  return (data?.data ?? ({} as T)) as T
}

export const staffService = {
  async listStaff(removed = false): Promise<Staff[]> {
    const res = await authorizedAPI.get<ApiEnvelope<Staff[]>>('/users', {
      params: removed ? { removed: true } : undefined,
    })
    return unwrap(res.data) ?? []
  },

  async getStaff(id: string): Promise<StaffDetail> {
    const res = await authorizedAPI.get<ApiEnvelope<StaffDetail>>(`/users/${id}`)
    return unwrap(res.data)
  },

  async createStaff(body: CreateStaffRequest): Promise<void> {
    await authorizedAPI.post('/users', body)
  },

  async updateStaff(id: string, body: UpdateStaffRequest): Promise<void> {
    await authorizedAPI.patch(`/users/${id}`, body)
  },

  async restore(id: string): Promise<void> {
    await authorizedAPI.post(`/users/${id}/restore`)
  },

  async forceLogout(id: string): Promise<void> {
    await authorizedAPI.post(`/users/${id}/logout`)
  },

  async resendInvite(id: string): Promise<void> {
    await authorizedAPI.post(`/users/${id}/resend-invite`)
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
