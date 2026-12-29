import type { LucideIcon } from 'lucide-react'

interface FilterBase {
  id: string
  label: string
  icon?: LucideIcon
}

/** Pick any number of options. `value` may return several (e.g. roles). */
export interface SelectFilter<T> extends FilterBase {
  type: 'select'
  options: { value: string; label: string; icon?: LucideIcon }[]
  value: (row: T) => string | string[] | null | undefined
}
/** Numeric from/to. `money` takes major units and compares integer cents. */
export interface RangeFilter<T> extends FilterBase {
  type: 'number' | 'money'
  value: (row: T) => number | null | undefined
}
/** From/to calendar dates (viewer's timezone, both ends included). */
export interface DateFilter<T> extends FilterBase {
  type: 'date'
  value: (row: T) => string | null | undefined
}
/** From/to hour of the day; a range past midnight (22:00–02:00) wraps. */
export interface TimeFilter<T> extends FilterBase {
  type: 'time'
  value: (row: T) => string | null | undefined
}
export type TableFilter<T> = SelectFilter<T> | RangeFilter<T> | DateFilter<T> | TimeFilter<T>

export interface SortOption<T> {
  id: string
  label: string
  value: (row: T) => string | number | null | undefined
}

export interface RangeValue {
  from?: string
  to?: string
}
export type FilterValue = string[] | RangeValue

export interface FilterState {
  values: Record<string, FilterValue>
  sort?: { id: string; desc: boolean }
}

export const EMPTY_FILTERS: FilterState = { values: {} }

export function isFilterSet(value: FilterValue | undefined): boolean {
  if (!value) return false
  return Array.isArray(value) ? value.length > 0 : Boolean(value.from || value.to)
}

const minutesOf = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

function inRange(n: number, from: number | undefined, to: number | undefined) {
  return (from === undefined || n >= from) && (to === undefined || n <= to)
}

function matches<T>(row: T, filter: TableFilter<T>, value: FilterValue): boolean {
  if (filter.type === 'select') {
    if (!Array.isArray(value)) return true
    const own = filter.value(row)
    if (own === null || own === undefined) return false
    return (Array.isArray(own) ? own : [own]).some((v) => value.includes(v))
  }
  if (Array.isArray(value)) return true

  const raw = filter.value(row)
  if (raw === null || raw === undefined || raw === '') return false

  if (filter.type === 'number' || filter.type === 'money') {
    const scale = filter.type === 'money' ? 100 : 1
    const bound = (s?: string) => (s ? Math.round(Number(s) * scale) : undefined)
    return inRange(Number(raw), bound(value.from), bound(value.to))
  }

  const date = new Date(raw as string)
  if (Number.isNaN(date.getTime())) return false

  if (filter.type === 'date') {
    const from = value.from ? new Date(`${value.from}T00:00:00`).getTime() : undefined
    const to = value.to ? new Date(`${value.to}T23:59:59.999`).getTime() : undefined
    return inRange(date.getTime(), from, to)
  }

  const at = date.getHours() * 60 + date.getMinutes()
  const from = value.from ? minutesOf(value.from) : 0
  const to = value.to ? minutesOf(value.to) : 24 * 60 - 1
  return from <= to ? at >= from && at <= to : at >= from || at <= to
}

/** Pure: the rows left after the filters, in the chosen order. */
export function applyFilters<T>(
  rows: T[],
  filters: TableFilter<T>[],
  sorts: SortOption<T>[],
  state: FilterState,
): T[] {
  const active = filters.filter((f) => isFilterSet(state.values[f.id]))
  const kept = active.length
    ? rows.filter((row) => active.every((f) => matches(row, f, state.values[f.id])))
    : rows

  const sort = sorts.find((s) => s.id === state.sort?.id)
  if (!sort) return kept
  const direction = state.sort?.desc ? -1 : 1
  return [...kept].sort((a, b) => {
    const x = sort.value(a)
    const y = sort.value(b)
    // Missing values go last in either direction.
    if (x === null || x === undefined || x === '') return y === null || y === undefined || y === '' ? 0 : 1
    if (y === null || y === undefined || y === '') return -1
    if (typeof x === 'number' && typeof y === 'number') return (x - y) * direction
    return String(x).localeCompare(String(y), undefined, { numeric: true, sensitivity: 'base' }) * direction
  })
}

/** Short text for an applied filter's chip. */
export function describeFilter<T>(filter: TableFilter<T>, value: FilterValue): string {
  if (Array.isArray(value)) {
    if (filter.type !== 'select') return ''
    const names = value.map((v) => filter.options.find((o) => o.value === v)?.label ?? v)
    return names.length > 2 ? `${names.length} selected` : names.join(', ')
  }
  if (value.from && value.to) return `${value.from} – ${value.to}`
  return value.from ? `from ${value.from}` : `up to ${value.to}`
}
