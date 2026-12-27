import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { queryKeys } from '@/lib/query-keys'
import { tableService } from '../api/table.service'
import type { TablePayload, TableStatePayload } from '../interfaces'

export function useTables(enabled = true) {
  return useQuery({
    queryKey: queryKeys.tables.all,
    queryFn: tableService.list,
    enabled,
  })
}

export function useCreateTable() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: TablePayload) => tableService.create(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.tables.all }),
  })
}

export function useUpdateTable() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: TablePayload }) =>
      tableService.update(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.tables.all }),
  })
}

export function useSetTableState() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: TableStatePayload }) =>
      tableService.setState(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.tables.all }),
  })
}

export function useReleaseTable() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => tableService.release(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.tables.all }),
  })
}

export function useDeleteTable() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => tableService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.tables.all }),
  })
}
