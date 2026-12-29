import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { Staff } from '@/features/staff/interfaces'
import { statusOfStaff } from '@/features/staff/lib/staff'

const STATUS: Record<string, { label: string; className: string }> = {
  active: { label: 'Active', className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400' },
  invited: { label: 'Invited', className: 'bg-champagne text-champagne-foreground' },
  disabled: { label: 'Suspended', className: 'bg-muted text-muted-foreground' },
  deleted: { label: 'Removed', className: 'bg-destructive/15 text-destructive' },
}

export function StaffStatusBadge({ staff }: { staff: Staff }) {
  const status = statusOfStaff(staff)
  const s = STATUS[status] ?? { label: status, className: 'bg-muted text-muted-foreground' }
  return (
    <Badge variant="outline" className={cn('border-transparent', s.className)}>
      {s.label}
    </Badge>
  )
}

export function OnShiftBadge({ on }: { on: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium',
        on ? 'text-emerald-700 dark:text-emerald-400' : 'text-muted-foreground',
      )}
    >
      <span
        className={cn('h-2 w-2 rounded-full', on ? 'bg-emerald-500' : 'bg-muted-foreground/40')}
      />
      {on ? 'On shift' : 'Off shift'}
    </span>
  )
}

export function RoleBadges({ staff }: { staff: Staff }) {
  if (staff.roles.length === 0) return <span className="text-sm text-muted-foreground">No role</span>
  return (
    <div className="flex flex-wrap gap-1">
      {staff.roles.map((r) => (
        <Badge key={r.id} variant="secondary">
          {r.name}
        </Badge>
      ))}
    </div>
  )
}
