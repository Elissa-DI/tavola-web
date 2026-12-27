import { Logo } from '@/components/brand/logo'
import { cn } from '@/lib/utils'

/**
 * The Tavola mark in champagne with a "Platform console" line. It sits on the
 * console's dark surfaces; `compact` drops the words in the collapsed sidebar.
 */
export function ConsoleLogo({
  className,
  collapsible = false,
}: {
  className?: string
  collapsible?: boolean
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <Logo
        showWord={false}
        className="[&>span]:bg-champagne [&>span]:text-champagne-foreground"
      />
      <span
        className={cn(
          'flex flex-col leading-none',
          collapsible && 'group-data-[collapsible=icon]:hidden',
        )}
      >
        <span className="font-display text-lg font-semibold tracking-tight">Tavola</span>
        <span className="mt-0.5 text-xs text-champagne">Platform console</span>
      </span>
    </span>
  )
}
