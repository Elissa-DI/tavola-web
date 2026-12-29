import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { queryKeys } from '@/lib/query-keys'
import { starterService } from '../api/starter.service'
import type { StarterKind, StarterPayload } from '../interfaces'

/** The cached lists each kind fills. */
const FILLS: Record<StarterKind, (readonly unknown[])[]> = {
  menu_categories: [queryKeys.menu.categories, queryKeys.menu.items()],
  stations: [queryKeys.stations],
  tables: [queryKeys.tables.all],
}

export function useStarterSuggestions(kind: StarterKind, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.starter(kind),
    queryFn: () => starterService.suggest(kind),
    enabled,
  })
}

export function useFillStarter(kind: StarterKind) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: StarterPayload) => starterService.fill(kind, body),
    // Also on failure: a refusal means somebody else has just filled the list.
    onSettled: () =>
      Promise.all(FILLS[kind].map((queryKey) => qc.invalidateQueries({ queryKey }))),
  })
}
