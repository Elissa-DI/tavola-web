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
import { Search } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { DataTablePagination } from './data-table-pagination'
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
  className?: string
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
  className,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])

  const table = useReactTable({
    data,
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
  const rows = table.getRowModel().rows
  const colCount = columns.length

  return (
    <div className={cn('space-y-3', className)}>
      {(searchCol || toolbar) && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {searchCol ? (
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={(searchCol.getFilterValue() as string) ?? ''}
                onChange={(e) => searchCol.setFilterValue(e.target.value)}
                placeholder={searchPlaceholder}
                className="pl-9"
              />
            </div>
          ) : (
            <span />
          )}
          {toolbar && <div className="flex flex-wrap items-center gap-2">{toolbar}</div>}
        </div>
      )}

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
                    {emptyState ?? (
                      <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
                        No results found.
                      </div>
                    )}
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

      {!loading && rows.length > 0 && <DataTablePagination table={table} />}
    </div>
  )
}
