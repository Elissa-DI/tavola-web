import { useMemo, useState } from 'react'

import {
  EMPTY_FILTERS,
  type FilterState,
  type FilterValue,
  isFilterSet,
  type RangeValue,
  type TableFilter,
} from '@/components/data-table/filters'
import { useDebouncedValue } from '@/hooks/use-debounced-value'

/** What a server-paged table is showing. */
export interface ServerTableState {
  search: string
  filters: FilterState
  page: number
  pageSize: number
}

/**
 * State of a table whose rows live on the server. `params` is ready to append to
 * the listing URL and `filterParams` leaves out the page, for totals and exports.
 */
export function useServerTable(
  toParams: (id: string, value: FilterValue) => [string, string][],
  { fixed = '', initialFilters = EMPTY_FILTERS, pageSize = 10 } = {},
) {
  const [state, setState] = useState<ServerTableState>({
    search: '',
    filters: initialFilters,
    page: 0,
    pageSize,
  })
  const search = useDebouncedValue(state.search.trim())

  const filterParams = useMemo(() => {
    const params = new URLSearchParams(fixed)
    if (search) params.set('q', search)
    for (const [id, value] of Object.entries(state.filters.values)) {
      if (!isFilterSet(value)) continue
      for (const [key, v] of toParams(id, value)) params.append(key, v)
    }
    return params.toString()
  }, [fixed, search, state.filters.values, toParams])

  const params = useMemo(() => {
    const all = new URLSearchParams(filterParams)
    if (state.filters.sort) {
      all.set('sort', state.filters.sort.id)
      all.set('dir', state.filters.sort.desc ? 'desc' : 'asc')
    }
    all.set('page', String(state.page + 1))
    all.set('per_page', String(state.pageSize))
    return all.toString()
  }, [filterParams, state.filters.sort, state.page, state.pageSize])

  return { state, setState, params, filterParams }
}

/** Repeated parameters for a multi-choice filter. */
export const choices = (key: string, value: FilterValue): [string, string][] =>
  Array.isArray(value) ? value.map((v) => [key, v]) : []

/** Whole days in the viewer's timezone, as instants. */
export function dayRange(from: string, to: string, value: FilterValue): [string, string][] {
  const range = value as RangeValue
  const out: [string, string][] = []
  if (range.from) out.push([from, new Date(`${range.from}T00:00:00`).toISOString()])
  if (range.to) out.push([to, new Date(`${range.to}T23:59:59.999`).toISOString()])
  return out
}

/** A filter the server applies, so it never needs a row's value. */
export const serverFilter = <T>(
  filter: Omit<TableFilter<T>, 'value'> & {
    options?: { value: string; label: string }[]
  },
): TableFilter<T> => ({ ...filter, value: () => null }) as TableFilter<T>

export const serverSort = (id: string, label: string) => ({ id, label, value: () => null })
