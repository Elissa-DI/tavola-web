import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { queryKeys } from '@/lib/query-keys'
import { subscriptionService } from '@/features/subscription/api/subscription.service'
import type {
  OwnerEntitlements,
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
    },
  })
}
