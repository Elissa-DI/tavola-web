import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { queryKeys } from '@/lib/query-keys'
import { stationService } from '../api/station.service'
import type { StationPayload } from '../interfaces'

export function useStations() {
  return useQuery({
    queryKey: queryKeys.stations,
    queryFn: stationService.list,
  })
}

export function useCreateStation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: StationPayload) => stationService.create(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.stations }),
  })
}

export function useUpdateStation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: StationPayload }) =>
      stationService.update(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.stations }),
  })
}

export function useDeleteStation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => stationService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.stations }),
  })
}
