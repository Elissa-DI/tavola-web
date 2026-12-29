import {
  type ColumnDef,
  type SortingState,
  type ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { LayoutGrid, List, Search, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { cn } from '@/lib/utils'
import { DataTablePagination } from './data-table-pagination'
import { FilterSheet } from './filter-sheet'
import {
  applyFilters,
  describeFilter,
  EMPTY_FILTERS,
  isFilterSet,
  type FilterState,
  type SortOption,
  type TableFilter,
} from './filters'
import { TableSkeleton } from './table-skeleton'

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  /** Loading → skeleton rows (never a spinner). */
  loading?: boolean
  /** Column id to wire the built-in search box to. Omit to hide search. */
  searchColumn?: string
  searchPlaceholder?: string
  /** Right-aligned toolbar actions (e.g. the primary "Create" button). */
  toolbar?: React.ReactNode
  /** Shown when there are no rows and not loading. */
  emptyState?: React.ReactNode
  pageSize?: number
  onRowClick?: (row: TData) => void
  /** Filters offered in the right-side sheet. Memoize when built from data. */
  filters?: TableFilter<TData>[]
  /** "Sort by" choices offered in the same sheet. */
  sorts?: SortOption<TData>[]
  /** Filters applied before the user changes anything. */
  initialFilters?: FilterState
  /** Renders a row as a card and adds a table/cards switch to the toolbar. */
  renderCard?: (row: TData) => React.ReactNode
  /** Which view to start in when `renderCard` is set. */
  defaultView?: 'table' | 'cards'
  /** Remembers the chosen view between visits. */
  viewKey?: string
  className?: string
}

const NO_FILTERS: never[] = []

function storedView(key: string | undefined, fallback: 'table' | 'cards') {
  if (!key) return fallback
  try {
    const saved = localStorage.getItem(`tavola-view:${key}`)
    return saved === 'table' || saved === 'cards' ? saved : fallback
  } catch {
    return fallback
  }
}

/**
 * True when a click belongs to a control inside the row, or to a dialog or menu
 * opened from it (React events bubble out of portals), not to the row itself.
 */
function isOwnControl(e: React.MouseEvent<HTMLElement>): boolean {
  const target = e.target as HTMLElement
  return (
    !e.currentTarget.contains(target) ||
    target.closest('button, a, input, select, textarea, label') !== null
  )
}

/**
 * The ONE shared table used by every listing screen. Client-side sorting,
 * filtering and pagination out of the box. Loading shows skeleton rows.
 */
export function DataTable<TData, TValue>({
  columns,
  data,
  loading = false,
  searchColumn,
  searchPlaceholder = 'Search…',
  toolbar,
  emptyState,
  pageSize = 10,
  onRowClick,
  filters = NO_FILTERS,
  sorts = NO_FILTERS,
  initialFilters = EMPTY_FILTERS,
  renderCard,
  defaultView = 'table',
  viewKey,
  className,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [applied, setApplied] = useState<FilterState>(initialFilters)
  const [view, setView] = useState(() => storedView(viewKey, defaultView))
  const cards = Boolean(renderCard) && view === 'cards'

  const visible = useMemo(
    () => applyFilters(data, filters, sorts, applied),
    [data, filters, sorts, applied],
  )

  const table = useReactTable({
    data: visible,
    columns,
    state: { sorting, columnFilters },
    initialState: { pagination: { pageSize } },
    onSortingChange: setSorting,
    onColumnFiltersChange: (updater) => {
      setColumnFilters(updater)
      table.setPageIndex(0)
    },
    // Live refetches replace `data`; don't throw the user back to page one.
    autoResetPageIndex: false,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  // Rows can disappear (delete, filter): never strand the user past the end.
  const lastPage = Math.max(0, table.getPageCount() - 1)
  const { pageIndex } = table.getState().pagination
  useEffect(() => {
    if (pageIndex > lastPage) table.setPageIndex(lastPage)
  }, [pageIndex, lastPage, table])

  const searchCol = searchColumn ? table.getColumn(searchColumn) : undefined
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search)
  useEffect(() => {
    if (searchCol && ((searchCol.getFilterValue() as string) ?? '') !== debouncedSearch) {
      searchCol.setFilterValue(debouncedSearch)
    }
  }, [debouncedSearch, searchCol])

  const changeView = (next: 'table' | 'cards') => {
    setView(next)
    if (!viewKey) return
    try {
      localStorage.setItem(`tavola-view:${viewKey}`, next)
    } catch {
      /* Private mode: the choice lasts for this visit only. */
    }
  }
  const applyState = (next: FilterState) => {
    setApplied(next)
    table.setPageIndex(0)
  }

  const activeFilters = filters.filter((f) => isFilterSet(applied.values[f.id]))
  const hasFilters = filters.length > 0 || sorts.length > 0
  const rows = table.getRowModel().rows
  const empty = data.length > 0 && !loading ? (
    <div className="flex h-40 flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
      <span>Nothing matches your search and filters.</span>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          setSearch('')
          applyState(EMPTY_FILTERS)
        }}
      >
        <X className="h-4 w-4" /> Clear all
      </Button>
    </div>
  ) : (
    (emptyState ?? (
      <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
        No results found.
      </div>
    ))
  )
  const colCount = columns.length

  return (
    <div className={cn('space-y-3', className)}>
      {(searchCol || toolbar || hasFilters || renderCard) && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {searchCol && (
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                aria-label={searchPlaceholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={searchPlaceholder}
                className="pl-9"
              />
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2 sm:ml-auto sm:justify-end">
            {toolbar}
            {renderCard && (
              <div className="flex rounded-lg border bg-card p-0.5" role="group" aria-label="View">
                {(
                  [
                    ['cards', LayoutGrid, 'Card view'],
                    ['table', List, 'Table view'],
                  ] as const
                ).map(([id, Icon, label]) => (
                  <Button
                    key={id}
                    type="button"
                    variant={view === id ? 'secondary' : 'ghost'}
                    size="icon"
                    aria-label={label}
                    aria-pressed={view === id}
                    title={label}
                    onClick={() => changeView(id)}
                  >
                    <Icon className="h-4 w-4" />
                  </Button>
                ))}
              </div>
            )}
            {hasFilters && (
              <FilterSheet filters={filters} sorts={sorts} value={applied} onApply={applyState} />
            )}
          </div>
        </div>
      )}

      {activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {activeFilters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              aria-label={`Remove filter ${filter.label}`}
              onClick={() => {
                const values = { ...applied.values }
                delete values[filter.id]
                applyState({ ...applied, values })
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {filter.label}: {describeFilter(filter, applied.values[filter.id])}
              <X className="h-3 w-3" />
            </button>
          ))}
          <Button variant="ghost" size="sm" onClick={() => applyState({ ...applied, values: {} })}>
            Clear filters
          </Button>
        </div>
      )}

      {cards && renderCard ? (
        loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-64 rounded-xl" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="rounded-xl border bg-card">{empty}</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((row) => (
              <div key={row.id} className="min-w-0">
                {renderCard(row.original)}
              </div>
            ))}
          </div>
        )
      ) : (
      <div className="overflow-hidden rounded-xl border bg-card">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id} className="hover:bg-transparent">
                {hg.headers.map((header) => (
                  <TableHead key={header.id} className="whitespace-nowrap">
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          {loading ? (
            <TableSkeleton rows={pageSize} columns={colCount} />
          ) : (
            <TableBody>
              {rows.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={colCount} className="h-40 p-0">
                    {empty}
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && 'selected'}
                    className={cn(
                      onRowClick &&
                        'cursor-pointer focus-visible:bg-muted/50 focus-visible:outline-none',
                    )}
                    tabIndex={onRowClick ? 0 : undefined}
                    onClick={(e) => {
                      if (onRowClick && !isOwnControl(e)) onRowClick(row.original)
                    }}
                    onKeyDown={(e) => {
                      if (onRowClick && e.key === 'Enter' && e.target === e.currentTarget) {
                        onRowClick(row.original)
                      }
                    }}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          )}
        </Table>
      </div>
      )}

      {!loading && rows.length > 0 && <DataTablePagination table={table} />}
    </div>
  )
}
