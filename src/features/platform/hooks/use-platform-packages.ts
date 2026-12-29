import {
  type QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import { platformService } from '@/features/platform/api/platform.service'
import type {
  CreatePackageRequest,
  PlatformPackage,
  UpdatePackageRequest,
} from '@/features/platform/interfaces'
import { queryKeys } from '@/lib/query-keys'

/**
 * A package edit changes what every venue on it is entitled to, so the cached
 * venue subscriptions are stale too.
 */
function invalidatePackages(qc: QueryClient) {
  const [scope, venueSubscription] = queryKeys.platform.venueSubscription('')
  const [, singlePackage] = queryKeys.platform.package('')
  const [, packages] = queryKeys.platform.packages
  const [, usage] = queryKeys.platform.featureUsage
  const stale: unknown[] = [venueSubscription, singlePackage, packages, usage]
  return qc.invalidateQueries({
    predicate: ({ queryKey }) => queryKey[0] === scope && stale.includes(queryKey[1]),
  })
}

export function useFeatureCatalog() {
  return useQuery({
    queryKey: queryKeys.platform.features,
    queryFn: platformService.listFeatures,
    // Defined in the backend's code: it only changes with a deployment.
    staleTime: Infinity,
  })
}

export function usePackages(enabled = true) {
  return useQuery({
    enabled,
    queryKey: queryKeys.platform.packages,
    queryFn: platformService.listPackages,
  })
}

export function usePackage(id: string) {
  return useQuery({
    queryKey: queryKeys.platform.package(id),
    queryFn: () => platformService.getPackage(id),
  })
}

export function useCreatePackage() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: CreatePackageRequest) => platformService.createPackage(body),
    onSuccess: () => invalidatePackages(qc),
  })
}

/** Show the package the server just returned, then refresh what depends on it. */
function usePackageMutation<TVariables>(
  id: string,
  mutationFn: (variables: TVariables) => Promise<PlatformPackage>,
) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: (pkg) => {
      qc.setQueryData(queryKeys.platform.package(id), pkg)
      return invalidatePackages(qc)
    },
  })
}

export function useUpdatePackage(id: string) {
  return usePackageMutation(id, (body: UpdatePackageRequest) =>
    platformService.updatePackage(id, body),
  )
}

export function useSetPackageFeature(id: string) {
  return usePackageMutation(
    id,
    ({ feature, op }: { feature: string; op: 'add' | 'remove' }) =>
      platformService.setPackageFeature(id, feature, op),
  )
}

export function useMovePackageFeature(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ feature, toPackageId }: { feature: string; toPackageId: string }) =>
      platformService.movePackageFeature(id, feature, toPackageId),
    onSuccess: () => invalidatePackages(qc),
  })
}

export function useDeletePackage() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => platformService.deletePackage(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.platform.packages }),
  })
}
