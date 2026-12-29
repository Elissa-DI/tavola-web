import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { hasPermission } from '@/lib/access-control'
import { cn } from '@/lib/utils'
import { usePermissions, useRoles as useMyRoles } from '@/store/store.hooks'
import { useRoles } from '@/features/staff/hooks/use-staff'
import type { StaffRole } from '@/features/staff/interfaces'
import { canGrant } from '@/features/staff/lib/staff'

/** Role checkboxes. Roles that can do more than the viewer cannot be handed out. */
export function RolePicker({
  value,
  onChange,
  current = NONE,
}: {
  value: string[]
  onChange: (next: string[]) => void
  /** Roles the person already holds; those may stay ticked. */
  current?: StaffRole[]
}) {
  const perms = usePermissions()
  const iAmOwner = useMyRoles().includes('Owner')
  const canSee = hasPermission(perms, 'roles.view')
  const { data: roles, isLoading } = useRoles(canSee)

  if (isLoading) return <Skeleton className="h-32 rounded-lg" />
  if (!roles?.length) {
    return (
      <p className="text-sm text-muted-foreground">
        {canSee ? 'No roles yet. Create one first.' : 'You cannot see this venue’s roles.'}
      </p>
    )
  }
  return (
    <div className="max-h-56 space-y-1 overflow-y-auto rounded-lg border p-1.5">
      {roles.map((role) => {
        const checked = value.includes(role.id)
        const locked =
          !canGrant(role, perms, iAmOwner) && !checked && !current.some((r) => r.id === role.id)
        return (
          <Label
            key={role.id}
            title={locked ? 'This role can do more than you can' : undefined}
            className={cn(
              'flex cursor-pointer items-start gap-2 rounded-md px-2 py-2 font-normal transition-colors hover:bg-accent',
              locked && 'cursor-not-allowed opacity-50 hover:bg-transparent',
            )}
          >
            <Checkbox
              className="mt-0.5"
              checked={checked}
              disabled={locked}
              onCheckedChange={(on) =>
                onChange(on ? [...value, role.id] : value.filter((id) => id !== role.id))
              }
            />
            <span className="space-y-0.5">
              <span className="block text-sm font-medium">{role.name}</span>
              {role.description && (
                <span className="block text-xs text-muted-foreground">{role.description}</span>
              )}
            </span>
          </Label>
        )
      })}
    </div>
  )
}

const NONE: StaffRole[] = []
