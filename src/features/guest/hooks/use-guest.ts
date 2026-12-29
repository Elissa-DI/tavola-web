import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { statusOf } from '@/lib/api-error'
import { queryKeys } from '@/lib/query-keys'
import { guestService } from '../api/guest.service'
import type { GuestOrderPayload } from '../interfaces'
import { isFinished } from '../lib/tracking'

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

export function usePlaceGuestOrder(slug: string, code: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: GuestOrderPayload) => guestService.placeOrder(slug, code, body),
    // Never queue an order made offline: it would be sent long after.
    networkMode: 'always',
    onSuccess: (order) => queryClient.setQueryData(queryKeys.guest.order(slug, order.token), order),
  })
}

const POLL_MS = 8000

/** Follows an order until everything is served or cancelled. */
export function useTrackedOrder(slug: string, token: string) {
  return useQuery({
    queryKey: queryKeys.guest.order(slug, token),
    queryFn: ({ signal }) => guestService.trackOrder(slug, token, signal),
    networkMode: 'always',
    refetchOnWindowFocus: true,
    refetchInterval: ({ state }) =>
      statusOf(state.error) === 404 || (state.data && isFinished(state.data)) ? false : POLL_MS,
  })
}
