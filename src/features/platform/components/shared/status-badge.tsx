import { Badge } from '@/components/ui/badge'
import type { BadgeMeta } from '@/features/platform/lib/meta'
import { cn } from '@/lib/utils'

/** Icon + label + tint for any of the status maps in lib/meta. */
export function StatusBadge({ meta, className }: { meta: BadgeMeta; className?: string }) {
  const Icon = meta.icon
  return (
    <Badge
      variant="outline"
      className={cn('gap-1 whitespace-nowrap border-transparent', meta.badge, className)}
    >
      <Icon className="h-3 w-3" aria-hidden /> {meta.label}
    </Badge>
  )
}
