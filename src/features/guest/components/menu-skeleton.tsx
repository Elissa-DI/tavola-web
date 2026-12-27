import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { GUTTER, PAGE_WIDTH } from '../lib/layout'

const STILL = 'motion-reduce:animate-none'
const TABS = ['w-20', 'w-16', 'w-24', 'w-20', 'w-16']
const DISHES = ['w-36', 'w-28', 'w-44', 'w-32', 'w-40', 'w-24']

/** The menu page's own shape (search, tabs, dishes) while the menu loads. */
export function MenuSkeleton() {
  return (
    <div>
      <p role="status" className="sr-only">
        Loading the menu
      </p>
      <div aria-hidden="true">
        <div className={cn(PAGE_WIDTH, GUTTER, 'space-y-3 pb-4 pt-5')}>
          <Skeleton className={cn('h-12 rounded-full md:max-w-md', STILL)} />
          {[0, 1].map((row) => (
            <div key={row} className="flex gap-2 overflow-hidden">
              {TABS.map((width, i) => (
                <Skeleton key={i} className={cn('h-9 shrink-0 rounded-full', width, STILL)} />
              ))}
            </div>
          ))}
        </div>
        <div className="border-b border-border">
          <div
            className={cn(PAGE_WIDTH, GUTTER, 'flex h-14 items-center gap-6 overflow-hidden')}
          >
            {TABS.map((width, i) => (
              <Skeleton key={i} className={cn('h-5 shrink-0', width, STILL)} />
            ))}
          </div>
        </div>
        <div className={cn(PAGE_WIDTH, GUTTER, 'pt-12')}>
          <Skeleton className={cn('mx-auto h-9 w-40', STILL)} />
          <Skeleton className={cn('mx-auto mt-3 h-4 w-60 max-w-full', STILL)} />
          <div className="mt-4 md:grid md:grid-cols-2 md:gap-x-14">
            {DISHES.map((width, i) => (
              <div key={i} className="py-4">
                <div className="flex items-end gap-2">
                  <Skeleton className={cn('h-6', width, STILL)} />
                  <span className="flex-1 border-b-2 border-dotted border-muted-foreground/40" />
                  <Skeleton className={cn('h-5 w-14', STILL)} />
                </div>
                <Skeleton className={cn('mt-3 h-4 w-full', STILL)} />
                <Skeleton className={cn('mt-2 h-4 w-2/3', STILL)} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/** Holds the call bar's place while the table is looked up. */
export function CallBarSkeleton() {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background py-3',
        GUTTER,
      )}
    >
      <Skeleton className={cn('mx-auto h-14 w-full max-w-md rounded-full', STILL)} />
    </div>
  )
}
