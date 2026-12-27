import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { queryKeys } from '@/lib/query-keys'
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
export function useItems() {
  return useQuery({
    queryKey: queryKeys.menu.items(),
    queryFn: menuService.listItems,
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

export function useCreateItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: ItemPayload) => menuService.createItem(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.menu.items() }),
  })
}

export function useUpdateItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: ItemPayload }) =>
      menuService.updateItem(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.menu.items() }),
  })
}

export function useDeleteItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => menuService.deleteItem(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.menu.items() }),
  })
}
