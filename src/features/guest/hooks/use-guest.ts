import { useQuery } from '@tanstack/react-query'

import { queryKeys } from '@/lib/query-keys'
import { guestService } from '../api/guest.service'

/**
 * `networkMode: 'always'` lets a request made offline fail and show a retry.
 * By default React Query pauses it, which would leave the skeleton up forever.
 */
export function useGuestMenu(slug: string) {
  return useQuery({
    queryKey: queryKeys.guest.menu(slug),
    queryFn: ({ signal }) => guestService.menu(slug, signal),
    networkMode: 'always',
    staleTime: 60_000,
    // Guests come back to this tab all evening: pick up sold-out dishes.
    refetchOnWindowFocus: true,
  })
}

export function useGuestTable(slug: string, code: string | undefined) {
  return useQuery({
    queryKey: queryKeys.guest.table(slug, code ?? ''),
    queryFn: ({ signal }) => guestService.table(slug, code ?? '', signal),
    enabled: !!code,
    networkMode: 'always',
    staleTime: 5 * 60_000,
  })
}
