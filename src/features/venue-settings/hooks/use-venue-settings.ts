import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { queryKeys } from '@/lib/query-keys'
import { venueSettingsService } from '../api/venue-settings.service'

/** Asked again whenever it is shown: the owner may have changed it meanwhile. */
export function useVenueSettings() {
  return useQuery({
    queryKey: queryKeys.venueSettings,
    queryFn: venueSettingsService.get,
    staleTime: 0,
  })
}

export function useSetPayTiming() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: venueSettingsService.setPayTiming,
    onSuccess: (settings) => qc.setQueryData(queryKeys.venueSettings, settings),
  })
}
