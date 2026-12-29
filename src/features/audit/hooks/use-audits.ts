import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'

import { auditService } from '@/features/audit/api/audit.service'
import type { AuditSource } from '@/features/audit/interfaces'
import { queryKeys } from '@/lib/query-keys'

export function useAudits(source: AuditSource, params: string) {
  return useQuery({
    queryKey: queryKeys.audits.list(source, params),
    queryFn: () => auditService.list(source, params),
    placeholderData: keepPreviousData,
  })
}

export function useAuditStats(source: AuditSource, params: string) {
  return useQuery({
    queryKey: queryKeys.audits.stats(source, params),
    queryFn: () => auditService.stats(source, params),
    placeholderData: keepPreviousData,
  })
}

export function useAuditActions(source: AuditSource) {
  return useQuery({
    queryKey: queryKeys.audits.actions(source),
    queryFn: () => auditService.actions(source),
  })
}

/** Downloads the filtered entries as a CSV file. */
export function useExportAudits(source: AuditSource) {
  return useMutation({
    mutationFn: (params: string) => auditService.exportCsv(source, params),
    onSuccess: (blob) => {
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `audits-${new Date().toISOString().slice(0, 10)}.csv`
      link.click()
      URL.revokeObjectURL(url)
    },
  })
}
