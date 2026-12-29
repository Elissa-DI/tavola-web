import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { platformService } from '@/features/platform/api/platform.service'
import type {
  AssignPackageRequest,
  SetSubscriptionStateRequest,
  UpdateProvisioningRequest,
} from '@/features/platform/interfaces'
import { queryKeys } from '@/lib/query-keys'

export function useSubscriptions() {
  return useQuery({
    queryKey: queryKeys.platform.subscriptions(),
    queryFn: platformService.listSubscriptions,
  })
}

export function useVenueSubscription(venueId: string) {
  return useQuery({
    queryKey: queryKeys.platform.venueSubscription(venueId),
    queryFn: () => platformService.getVenueSubscription(venueId),
  })
}

/** Every subscription change re-resolves the venue's entitlements. */
function useSubscriptionMutation<TVariables, TData>(
  venueId: string,
  mutationFn: (variables: TVariables) => Promise<TData>,
) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({
          queryKey: queryKeys.platform.venueSubscription(venueId),
        }),
        qc.invalidateQueries({ queryKey: queryKeys.platform.subscriptions() }),
        qc.invalidateQueries({ queryKey: queryKeys.platform.featureUsage }),
      ]),
  })
}

export function useAssignPackage(venueId: string) {
  return useSubscriptionMutation(venueId, (body: AssignPackageRequest) =>
    platformService.assignPackage(venueId, body),
  )
}

export function useSetSubscriptionState(venueId: string) {
  return useSubscriptionMutation(venueId, (body: SetSubscriptionStateRequest) =>
    platformService.setSubscriptionState(venueId, body),
  )
}

export function useOverrideFeature(venueId: string) {
  return useSubscriptionMutation(
    venueId,
    ({ feature, op }: { feature: string; op: 'grant' | 'revoke' }) =>
      platformService.overrideFeature(venueId, feature, op),
  )
}

export function useProvisioning(venueId: string) {
  return useQuery({
    queryKey: queryKeys.platform.provisioning(venueId),
    queryFn: () => platformService.getProvisioning(venueId),
  })
}

export function useRequestProvisioning(venueId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => platformService.requestProvisioning(venueId),
    onSuccess: (data) =>
      qc.setQueryData(queryKeys.platform.provisioning(venueId), data),
  })
}

export function useUpdateProvisioning(venueId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: UpdateProvisioningRequest) =>
      platformService.updateProvisioning(venueId, body),
    onSuccess: (data) => {
      qc.setQueryData(queryKeys.platform.provisioning(venueId), data)
      // Activation also flips the venue's deployment to dedicated.
      return qc.invalidateQueries({ queryKey: queryKeys.platform.venues() })
    },
  })
}
