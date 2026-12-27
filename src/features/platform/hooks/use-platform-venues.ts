import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { platformService } from '@/features/platform/api/platform.service'
import type { CreateVenueRequest, VenueStatus } from '@/features/platform/interfaces'
import { queryKeys } from '@/lib/query-keys'

export function usePlatformVenues() {
  return useQuery({
    queryKey: queryKeys.platform.venues(),
    queryFn: platformService.listVenues,
  })
}

/** The API has no single-venue endpoint, so this reads from the list. */
export function usePlatformVenue(id: string) {
  return useQuery({
    queryKey: queryKeys.platform.venues(),
    queryFn: platformService.listVenues,
    select: (venues) => venues.find((venue) => venue.id === id) ?? null,
  })
}

export function useCreateVenue() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: CreateVenueRequest) => platformService.createVenue(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.platform.venues() }),
  })
}

export function useSetVenueStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: VenueStatus }) =>
      platformService.setVenueStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.platform.venues() }),
  })
}
