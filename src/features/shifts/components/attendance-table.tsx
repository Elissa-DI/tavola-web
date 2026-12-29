import { useMemo } from 'react'
import { History } from 'lucide-react'

import { DataTable } from '@/components/data-table'
import type { ShiftAttendance } from '@/features/shifts/interfaces'
import {
  attendanceColumns,
  attendanceFilters,
  attendanceSorts,
} from '@/features/shifts/table/attendance-columns'

/** Who worked and when. `withPerson` is off on one person's own page. */
export function AttendanceTable({
  rows,
  timezone,
  loading,
  withPerson = false,
}: {
  rows: ShiftAttendance[]
  timezone: string
  loading?: boolean
  withPerson?: boolean
}) {
  const columns = useMemo(() => attendanceColumns(timezone, withPerson), [timezone, withPerson])
  const filters = useMemo(() => attendanceFilters(rows), [rows])
  return (
    <DataTable
      columns={columns}
      data={rows}
      loading={loading}
      searchColumn="search"
      searchPlaceholder={withPerson ? 'Search by person or shift…' : 'Search shifts…'}
      filters={filters}
      sorts={attendanceSorts}
      emptyState={
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <div className="rounded-full bg-primary/10 p-4 text-primary">
            <History className="h-7 w-7" />
          </div>
          <div>
            <p className="font-medium">Nothing worked yet</p>
            <p className="text-sm text-muted-foreground">Shifts appear here once they start.</p>
          </div>
        </div>
      }
    />
  )
}
