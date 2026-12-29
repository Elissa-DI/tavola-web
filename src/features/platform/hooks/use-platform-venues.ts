import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { platformService } from '@/features/platform/api/platform.service'
import type { CreateVenueRequest, VenueStatus } from '@/features/platform/interfaces'
import { queryKeys } from '@/lib/query-keys'

export function usePlatformVenues(enabled = true) {
  return useQuery({
    queryKey: queryKeys.platform.venues(),
    queryFn: platformService.listVenues,
    enabled,
  })
}

/** Reads from the list, which every console page shares. */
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
    onSuccess: () =>
      Promise.all(
        [
          queryKeys.platform.venues(),
          queryKeys.platform.allUsers,
          queryKeys.platform.venueTypes,
          queryKeys.platform.featureUsage,
          queryKeys.platform.roleTemplates,
        ].map((queryKey) => qc.invalidateQueries({ queryKey })),
      ),
  })
}

export function useSetVenueStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: VenueStatus }) =>
      platformService.setVenueStatus(id, status),
    onSuccess: () =>
      Promise.all(
        [
          queryKeys.platform.venues(),
          queryKeys.platform.allUsers,
          queryKeys.platform.venueTypes,
          queryKeys.platform.featureUsage,
          queryKeys.platform.roleTemplates,
        ].map((queryKey) => qc.invalidateQueries({ queryKey })),
      ),
  })
}
