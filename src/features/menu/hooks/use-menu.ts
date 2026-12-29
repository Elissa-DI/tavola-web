import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { stationService } from '@/features/stations/api/station.service'
import { hasPermission } from '@/lib/access-control'
import { queryKeys } from '@/lib/query-keys'
import { usePermissions } from '@/store/store.hooks'
import { menuService } from '../api/menu.service'
import type { CategoryPayload, ItemPayload } from '../interfaces'

// ── Categories ──────────────────────────────────────────────────────────────
export function useCategories() {
  return useQuery({
    queryKey: queryKeys.menu.categories,
    queryFn: menuService.listCategories,
  })
}

export function useCreateCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: CategoryPayload) => menuService.createCategory(body),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.menu.categories }),
  })
}

export function useUpdateCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: CategoryPayload }) =>
      menuService.updateCategory(id, body),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.menu.categories }),
  })
}

export function useDeleteCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => menuService.deleteCategory(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.menu.categories }),
  })
}

// ── Items ───────────────────────────────────────────────────────────────────
export function useItems(enabled = true) {
  return useQuery({
    queryKey: queryKeys.menu.items(),
    queryFn: menuService.listItems,
    enabled,
  })
}

/** Full item detail incl. variants and modifier groups (for the order builder). */
export function useMenuItem(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.menu.item(id ?? 'none'),
    queryFn: () => menuService.getItem(id as string),
    enabled: !!id,
  })
}

/** Any change to a dish shows in the listing and on its own page. */
function useItemMutation<TArgs, TResult>(
  mutationFn: (args: TArgs) => Promise<TResult>,
  idOf: (args: TArgs) => string | undefined,
) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: (_result, args) => {
      const id = idOf(args)
      if (id) void qc.invalidateQueries({ queryKey: queryKeys.menu.item(id) })
      return qc.invalidateQueries({ queryKey: queryKeys.menu.items() })
    },
  })
}

export function useCreateItem() {
  return useItemMutation(
    (body: ItemPayload) => menuService.createItem(body),
    () => undefined,
  )
}

export function useUpdateItem() {
  return useItemMutation(
    ({ id, body }: { id: string; body: ItemPayload }) => menuService.updateItem(id, body),
    ({ id }) => id,
  )
}

export function useSetItemAvailable() {
  return useItemMutation(
    ({ id, available }: { id: string; available: boolean }) =>
      menuService.setItemAvailable(id, available),
    ({ id }) => id,
  )
}

export function useDeleteItem() {
  return useItemMutation(
    (id: string) => menuService.deleteItem(id),
    () => undefined, // refetching a deleted dish would only answer 404
  )
}

// ── Stations, for roles that may read them ──────────────────────────────────
export function useStationOptions() {
  const allowed = hasPermission(usePermissions(), 'stations.view')
  return useQuery({
    queryKey: queryKeys.stations,
    queryFn: stationService.list,
    enabled: allowed,
  })
}
