import { Ban, CheckCircle2, CircleDot, FileText, Undo2 } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { InvoiceStatus } from '@/features/invoices/interfaces'

const STYLES: Record<
  InvoiceStatus,
  { label: string; className: string; icon: LucideIcon }
> = {
  draft: {
    label: 'Draft',
    className: 'bg-muted text-muted-foreground',
    icon: FileText,
  },
  open: {
    label: 'Open',
    className: 'bg-champagne text-champagne-foreground',
    icon: CircleDot,
  },
  paid: {
    label: 'Paid',
    className: 'bg-primary/15 text-primary dark:text-emerald-400',
    icon: CheckCircle2,
  },
  void: {
    label: 'Void',
    className: 'bg-muted text-muted-foreground line-through',
    icon: Ban,
  },
  refunded: {
    label: 'Refunded',
    className: 'bg-destructive/15 text-destructive',
    icon: Undo2,
  },
}

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  const style = STYLES[status] ?? STYLES.draft
  const Icon = style.icon
  return (
    <Badge
      variant="outline"
      className={cn('gap-1 border-transparent', style.className)}
    >
      <Icon className="h-3 w-3" />
      {style.label}
    </Badge>
  )
}
