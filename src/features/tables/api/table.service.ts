import { authorizedAPI } from '@/config/axios.config'
import type { ApiEnvelope } from '@/features/auth/interfaces'
import type { Table, TablePayload, TableStatePayload } from '../interfaces'

function unwrap<T>(data: ApiEnvelope<T>): T {
  return (data?.data ?? ({} as T)) as T
}

/**
 * Every tables HTTP call. The list endpoint wraps its array (`data.tables`);
 * single-entity endpoints return the entity as `data`.
 */
export const tableService = {
  async list(): Promise<Table[]> {
    const res = await authorizedAPI.get<ApiEnvelope<{ tables: Table[] }>>('/tables')
    return unwrap(res.data).tables ?? []
  },

  async create(body: TablePayload): Promise<Table> {
    const res = await authorizedAPI.post<ApiEnvelope<Table>>('/tables', body)
    return unwrap(res.data)
  },

  async update(id: string, body: TablePayload): Promise<Table> {
    const res = await authorizedAPI.put<ApiEnvelope<Table>>(`/tables/${id}`, body)
    return unwrap(res.data)
  },

  async setState(id: string, body: TableStatePayload): Promise<Table> {
    const res = await authorizedAPI.put<ApiEnvelope<Table>>(
      `/tables/${id}/state`,
      body,
    )
    return unwrap(res.data)
  },

  async release(id: string): Promise<Table> {
    const res = await authorizedAPI.post<ApiEnvelope<Table>>(
      `/tables/${id}/release`,
      {},
    )
    return unwrap(res.data)
  },

  async remove(id: string): Promise<void> {
    await authorizedAPI.delete(`/tables/${id}`)
  },
}
