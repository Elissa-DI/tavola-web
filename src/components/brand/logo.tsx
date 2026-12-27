import { cn } from '@/lib/utils'

/** Tavola wordmark + mark. Uses brand tokens so it adapts to light/dark. */
export function Logo({
  className,
  showWord = true,
}: {
  className?: string
  showWord?: boolean
}) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M7 3v7a3 3 0 0 0 3 3v8M7 3v4M10 3v4M13 3c0 2 1.5 3 2.5 3.5C17 7 18 8 18 11v10"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {showWord && (
        <span className="font-display text-xl font-semibold tracking-tight">
          Tavola
        </span>
      )}
    </span>
  )
}
