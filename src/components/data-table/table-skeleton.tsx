import { Skeleton } from '@/components/ui/skeleton'
import { TableBody, TableCell, TableRow } from '@/components/ui/table'

/** Skeleton rows for a loading DataTable — never a spinner. */
export function TableSkeleton({
  rows = 8,
  columns,
}: {
  rows?: number
  columns: number
}) {
  return (
    <TableBody>
      {Array.from({ length: rows }).map((_, r) => (
        <TableRow key={r} className="hover:bg-transparent">
          {Array.from({ length: columns }).map((_, c) => (
            <TableCell key={c} className="py-3.5">
              <Skeleton
                className="h-4"
                style={{ width: `${55 + ((r + c) % 4) * 12}%` }}
              />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </TableBody>
  )
}
