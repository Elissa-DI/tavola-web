import type { AxiosInstance } from 'axios'

import { authorizedAPI } from '@/config/axios.config'
import type { AuditEntry, AuditSource, AuditStats, Page } from '@/features/audit/interfaces'
import { platformAPI } from '@/features/platform/api/platform-client'

// The same paths exist on both planes; the client decides which one answers.
const clients: Record<AuditSource, AxiosInstance> = {
  platform: platformAPI,
  venue: authorizedAPI,
}

export const auditService = {
  async list(source: AuditSource, params: string): Promise<Page<AuditEntry>> {
    const res = await clients[source].get<{
      data: AuditEntry[]
      pagination: { total: number }
    }>(`/audits?${params}`)
    return { rows: res.data.data, total: res.data.pagination.total }
  },

  async stats(source: AuditSource, params: string): Promise<AuditStats> {
    const res = await clients[source].get<{ data: AuditStats }>(`/audits/stats?${params}`)
    return res.data.data
  },

  async actions(source: AuditSource): Promise<string[]> {
    const res = await clients[source].get<{ data?: string[] }>('/audits/actions')
    return res.data.data ?? []
  },

  async exportCsv(source: AuditSource, params: string): Promise<Blob> {
    const res = await clients[source].get<Blob>(`/audits/export.csv?${params}`, {
      responseType: 'blob',
    })
    return res.data
  },
}
