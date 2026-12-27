import { Skeleton } from '@/components/ui/skeleton'

/** Shown while a route's code is downloading (slow connections only). */
export function RoutePending() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6" role="status" aria-label="Loading">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-4 w-72 max-w-full" />
      <Skeleton className="h-28 w-full rounded-xl" />
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  )
}
