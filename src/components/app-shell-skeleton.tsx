import { Skeleton } from '@/components/ui/skeleton'

/** Mirrors the portal layout while the session is being restored. */
export function AppShellSkeleton() {
  return (
    <div className="flex min-h-screen bg-background" role="status" aria-label="Loading">
      <aside className="hidden w-64 shrink-0 space-y-6 border-r p-4 md:block">
        <Skeleton className="h-8 w-32" />
        {[3, 2, 2].map((count, group) => (
          <div key={group} className="space-y-2">
            <Skeleton className="h-3 w-20" />
            {Array.from({ length: count }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
          </div>
        ))}
      </aside>
      <div className="flex-1">
        <div className="flex h-14 items-center justify-end gap-3 border-b px-4">
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-8 w-28" />
        </div>
        <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-72 w-full" />
        </div>
      </div>
    </div>
  )
}
