import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { Search, X } from 'lucide-react'
import { useEffect } from 'react'

import { DataTablePagination } from '@/components/data-table'
import { FilterSheet } from '@/components/data-table/filter-sheet'
import {
  describeFilter,
  EMPTY_FILTERS,
  type FilterState,
  isFilterSet,
  type SortOption,
  type TableFilter,
} from '@/components/data-table/filters'
import { TableSkeleton } from '@/components/data-table/table-skeleton'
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
import type { ServerTableState } from '@/features/audit/lib/server-table'
import { cn } from '@/lib/utils'

interface ServerTableProps<TData> {
  columns: ColumnDef<TData>[]
  rows: TData[] | undefined
  total: number
  /** First load only; later pages keep the previous rows, dimmed. */
  loading: boolean
  refreshing?: boolean
  state: ServerTableState
  onStateChange: (next: ServerTableState) => void
  searchPlaceholder: string
  filters: TableFilter<TData>[]
  sorts: SortOption<TData>[]
  toolbar?: React.ReactNode
  /** Shown when the unfiltered list is empty or failed to load. */
  emptyState: React.ReactNode
  failed?: boolean
  onRowClick?: (row: TData) => void
}

/** The shared table's look for lists too long to load at once. */
export function ServerTable<TData>({
  columns,
  rows,
  total,
  loading,
  refreshing,
  state,
  onStateChange,
  searchPlaceholder,
  filters,
  sorts,
  toolbar,
  emptyState,
  failed,
  onRowClick,
}: ServerTableProps<TData>) {
  const pageCount = Math.ceil(total / state.pageSize)
  const table = useReactTable({
    data: rows ?? [],
    columns,
    state: { pagination: { pageIndex: state.page, pageSize: state.pageSize } },
    manualPagination: true,
    pageCount,
    getCoreRowModel: getCoreRowModel(),
    onPaginationChange: (updater) => {
      const current = { pageIndex: state.page, pageSize: state.pageSize }
      const next = typeof updater === 'function' ? updater(current) : updater
      onStateChange({
        ...state,
        page: next.pageSize === state.pageSize ? next.pageIndex : 0,
        pageSize: next.pageSize,
      })
    },
  })

  // Rows can disappear: never strand the user past the end.
  useEffect(() => {
    if (rows && state.page > 0 && state.page >= pageCount) {
      onStateChange({ ...state, page: Math.max(0, pageCount - 1) })
    }
  }, [rows, state, pageCount, onStateChange])

  const applyFilters = (next: FilterState) => onStateChange({ ...state, filters: next, page: 0 })
  const active = filters.filter((f) => isFilterSet(state.filters.values[f.id]))
  const narrowed = active.length > 0 || state.search.trim() !== ''
  const body = table.getRowModel().rows

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label={searchPlaceholder}
            value={state.search}
            maxLength={100}
            onChange={(e) => onStateChange({ ...state, search: e.target.value, page: 0 })}
            placeholder={searchPlaceholder}
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:ml-auto sm:justify-end">
          {toolbar}
          <FilterSheet
            filters={filters}
            sorts={sorts}
            value={state.filters}
            onApply={applyFilters}
          />
        </div>
      </div>

      {active.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {active.map((filter) => (
            <button
              key={filter.id}
              type="button"
              aria-label={`Remove filter ${filter.label}`}
              onClick={() => {
                const values = { ...state.filters.values }
                delete values[filter.id]
                applyFilters({ ...state.filters, values })
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {filter.label}: {describeFilter(filter, state.filters.values[filter.id])}
              <X className="h-3 w-3" />
            </button>
          ))}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => applyFilters({ ...state.filters, values: {} })}
          >
            <X className="h-4 w-4" /> Clear filters
          </Button>
        </div>
      )}

      <div
        aria-busy={refreshing}
        className={cn(
          'overflow-hidden rounded-xl border bg-card transition-opacity',
          refreshing && 'opacity-60',
        )}
      >
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id} className="hover:bg-transparent">
                {group.headers.map((header) => (
                  <TableHead key={header.id} className="whitespace-nowrap">
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          {loading ? (
            <TableSkeleton rows={state.pageSize} columns={columns.length} />
          ) : (
            <TableBody>
              {body.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={columns.length} className="h-40 p-0">
                    {narrowed && !failed ? (
                      <div className="flex h-40 flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
                        <span>Nothing matches your search and filters.</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            onStateChange({ ...state, search: '', filters: EMPTY_FILTERS, page: 0 })
                          }
                        >
                          <X className="h-4 w-4" /> Clear all
                        </Button>
                      </div>
                    ) : (
                      emptyState
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                body.map((row) => (
                  <TableRow
                    key={row.id}
                    className={cn(
                      onRowClick &&
                        'cursor-pointer focus-visible:bg-muted/50 focus-visible:outline-none',
                    )}
                    tabIndex={onRowClick ? 0 : undefined}
                    onClick={(e) => {
                      const target = e.target as HTMLElement
                      // Not for the row's own controls, nor for dialogs opened from it.
                      if (!e.currentTarget.contains(target) || target.closest('button, a')) return
                      onRowClick?.(row.original)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.target === e.currentTarget) {
                        onRowClick?.(row.original)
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

      {!loading && body.length > 0 && <DataTablePagination table={table} total={total} />}
    </div>
  )
}
