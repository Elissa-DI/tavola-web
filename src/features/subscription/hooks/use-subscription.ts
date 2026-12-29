import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { queryKeys } from '@/lib/query-keys'
import { subscriptionService } from '@/features/subscription/api/subscription.service'
import type {
  CheckoutRequest,
  ConfirmPaymentRequest,
  OwnerEntitlements,
  PlanChoice,
  ToggleFeatureRequest,
} from '@/features/subscription/interfaces'

export function useSubscription(enabled = true) {
  return useQuery({
    queryKey: queryKeys.subscription,
    queryFn: () => subscriptionService.get(),
    enabled,
  })
}

export function useToggleFeature() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: ToggleFeatureRequest) => subscriptionService.toggle(body),
    onSuccess: (view: OwnerEntitlements) => {
      qc.setQueryData(queryKeys.subscription, view)
      qc.invalidateQueries({ queryKey: queryKeys.subscription })
      // The Shifts page and the My Shifts link follow this switch.
      void qc.invalidateQueries({ queryKey: queryKeys.shifts.all })
    },
  })
}

// ─── Plans and payments ─────────────────────────────────────────────────────
export function usePlans() {
  return useQuery({
    queryKey: queryKeys.billing.plans,
    queryFn: () => subscriptionService.plans(),
  })
}

/** Always asks the server again: a price shown at checkout must be current. */
export function usePlanQuote(choice: PlanChoice | null) {
  return useQuery({
    queryKey: queryKeys.billing.quote(
      choice?.package_key ?? '',
      choice?.billing_cycle ?? '',
    ),
    queryFn: () => subscriptionService.quote(choice as PlanChoice),
    enabled: choice !== null,
    staleTime: 0,
    gcTime: 0,
    retry: false,
  })
}

export function useSubscriptionPayments(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.billing.payments,
    queryFn: () => subscriptionService.payments(),
    enabled,
  })
}

/** Everything that can change when the plan does. */
function useRefreshBilling() {
  const qc = useQueryClient()
  return () => {
    void qc.invalidateQueries({ queryKey: queryKeys.subscription })
    void qc.invalidateQueries({ queryKey: queryKeys.billing.plans })
    void qc.invalidateQueries({ queryKey: queryKeys.billing.payments })
    void qc.invalidateQueries({ queryKey: queryKeys.notifications.all })
  }
}

export function useCheckout() {
  return useMutation({
    mutationFn: (body: CheckoutRequest) => subscriptionService.checkout(body),
  })
}

export function useConfirmPayment() {
  const refresh = useRefreshBilling()
  return useMutation({
    mutationFn: ({ id, ...body }: ConfirmPaymentRequest & { id: string }) =>
      subscriptionService.confirmPayment(id, body),
    // A declined payment belongs in the history too.
    onSettled: refresh,
  })
}

export function useScheduleChange() {
  const refresh = useRefreshBilling()
  return useMutation({
    mutationFn: (body: PlanChoice) => subscriptionService.scheduleChange(body),
    onSuccess: refresh,
  })
}

export function useCancelScheduledChange() {
  const refresh = useRefreshBilling()
  return useMutation({
    mutationFn: () => subscriptionService.cancelScheduledChange(),
    onSuccess: refresh,
  })
}
