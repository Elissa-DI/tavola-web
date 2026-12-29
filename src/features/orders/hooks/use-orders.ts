import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { queryKeys } from '@/lib/query-keys'
import { orderService } from '../api/order.service'
import type { OrderFilter, ServeTiming, TicketStatus } from '../interfaces'

/**
 * Changes arrive over the live stream. This slow refresh covers a phone whose
 * connection dropped without noticing.
 */
const LIVE_FALLBACK_MS = 45_000

export function useOrders(filter: OrderFilter = {}, enabled = true) {
  return useQuery({
    queryKey: queryKeys.orders.list(filter),
    queryFn: () => orderService.list(filter),
    enabled,
  })
}

export function useOrder(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.orders.detail(id ?? 'none'),
    queryFn: () => orderService.get(id as string),
    enabled: !!id,
  })
}

/** Invalidate the whole orders + tickets family (incl. "my queue") after a mutation. */
function useInvalidateOrders() {
  const qc = useQueryClient()
  return (id?: string) => {
    qc.invalidateQueries({ queryKey: queryKeys.orders.all })
    qc.invalidateQueries({ queryKey: queryKeys.orders.allTickets })
    qc.invalidateQueries({ queryKey: queryKeys.tables.all })
    if (id) qc.invalidateQueries({ queryKey: queryKeys.orders.detail(id) })
  }
}

export function useCreateOrder() {
  const invalidate = useInvalidateOrders()
  return useMutation({
    mutationFn: orderService.create,
    onSuccess: (order) => invalidate(order.id),
  })
}

export function useCancelOrder() {
  const invalidate = useInvalidateOrders()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      orderService.cancel(id, reason),
    onSuccess: (order) => invalidate(order.id),
  })
}

export function useReleaseOrder() {
  const invalidate = useInvalidateOrders()
  return useMutation({
    mutationFn: (id: string) => orderService.release(id),
    onSuccess: (order) => invalidate(order.id),
  })
}

export function useTickets(params: { status?: string; station_id?: string } = {}) {
  return useQuery({
    queryKey: queryKeys.orders.tickets(params),
    queryFn: () => orderService.listTickets(params),
    refetchInterval: LIVE_FALLBACK_MS,
  })
}

export function useBoard(enabled = true) {
  return useQuery({
    enabled,
    queryKey: queryKeys.orders.board,
    queryFn: orderService.board,
    refetchInterval: LIVE_FALLBACK_MS,
  })
}

export function useSetTicketStation() {
  const invalidate = useInvalidateOrders()
  return useMutation({
    mutationFn: ({ id, stationId }: { id: string; stationId: string }) =>
      orderService.setTicketStation(id, stationId),
    onSuccess: () => invalidate(),
  })
}

export function useMyTickets() {
  return useQuery({
    queryKey: queryKeys.orders.myTickets,
    queryFn: orderService.myTickets,
    refetchInterval: LIVE_FALLBACK_MS,
  })
}

export function useSetTicketStatus(orderId?: string) {
  const invalidate = useInvalidateOrders()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: TicketStatus }) =>
      orderService.setTicketStatus(id, status),
    onSuccess: () => invalidate(orderId),
  })
}

export function useSetServeTiming(orderId?: string) {
  const invalidate = useInvalidateOrders()
  return useMutation({
    mutationFn: ({ id, timing }: { id: string; timing: ServeTiming }) =>
      orderService.setServeTiming(id, timing),
    onSuccess: () => invalidate(orderId),
  })
}

export function useCalls(all = false, enabled = true) {
  return useQuery({
    queryKey: all ? [...queryKeys.orders.calls, 'all'] : queryKeys.orders.calls,
    queryFn: () => orderService.listCalls(all),
    enabled,
    refetchInterval: LIVE_FALLBACK_MS,
  })
}

/** Invalidate every waiter-call cache entry (venue-wide and "mine"). */
function useInvalidateCalls() {
  const qc = useQueryClient()
  return () => {
    qc.invalidateQueries({ queryKey: queryKeys.orders.calls })
  }
}

export function useAcknowledgeCall() {
  const invalidate = useInvalidateCalls()
  return useMutation({
    mutationFn: (id: string) => orderService.acknowledgeCall(id),
    onSuccess: () => invalidate(),
  })
}

export function useResolveCall() {
  const invalidate = useInvalidateCalls()
  return useMutation({
    mutationFn: (id: string) => orderService.resolveCall(id),
    onSuccess: () => invalidate(),
  })
}

export function useWaiterAvailability(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.orders.availability,
    queryFn: () => orderService.getWaiterAvailability(),
    enabled,
    // A rostered shift starts and ends by itself, with nothing on screen to tell.
    refetchInterval: 60_000,
  })
}

export function useSetWaiterAvailability() {
  const queryClient = useQueryClient()
  const queryKey = queryKeys.orders.availability
  return useMutation({
    mutationFn: (available: boolean) => orderService.setWaiterAvailability(available),
    onMutate: async (available) => {
      await queryClient.cancelQueries({ queryKey })
      const previous = queryClient.getQueryData<boolean>(queryKey)
      queryClient.setQueryData(queryKey, available)
      return { previous }
    },
    onError: (_err, _available, context) =>
      queryClient.setQueryData(queryKey, context?.previous),
    onSettled: () => {
      // Going on shift hands out whatever was waiting for a waiter.
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.allTickets })
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.calls })
      return queryClient.invalidateQueries({ queryKey })
    },
  })
}
