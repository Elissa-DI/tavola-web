import type { ColumnDef } from '@tanstack/react-table'
import {
  CheckCircle2,
  Mail,
  MoreHorizontal,
  Pause,
  Play,
  ShieldCheck,
  Trash2,
  User as UserIcon,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import type { Staff, StaffStatus } from '@/features/staff/interfaces'

const STATUS: Record<string, { label: string; className: string }> = {
  active: { label: 'Active', className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400' },
  invited: { label: 'Invited', className: 'bg-champagne text-champagne-foreground' },
  disabled: { label: 'Suspended', className: 'bg-muted text-muted-foreground' },
  deleted: { label: 'Removed', className: 'bg-destructive/15 text-destructive' },
}

function StaffStatusBadge({ status }: { status: StaffStatus }) {
  const s = STATUS[status] ?? { label: status, className: 'bg-muted text-muted-foreground' }
  return (
    <Badge variant="outline" className={cn('border-transparent', s.className)}>
      {s.label}
    </Badge>
  )
}

export interface StaffActions {
  canManage: boolean
  onSetStatus: (staff: Staff, status: 'active' | 'disabled') => void
  onRemove: (staff: Staff) => void
}

export function staffColumns({ canManage, onSetStatus, onRemove }: StaffActions): ColumnDef<Staff>[] {
  const cols: ColumnDef<Staff>[] = [
    {
      id: 'name',
      header: 'Name',
      // Name and email together, so the search box finds either.
      accessorFn: (s) => `${s.first_name} ${s.last_name} ${s.email}`.trim(),
      cell: ({ row }) => {
        const s = row.original
        const name = `${s.first_name} ${s.last_name}`.trim()
        return (
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
              <UserIcon className="h-4 w-4" />
            </span>
            <span className="font-medium">{name || '—'}</span>
          </div>
        )
      },
    },
    {
      accessorKey: 'email',
      header: 'Email',
      cell: ({ row }) => (
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <Mail className="h-3.5 w-3.5" />
          {row.original.email}
        </span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => <StaffStatusBadge status={row.original.status} />,
    },
    {
      id: 'security',
      header: 'Security',
      cell: ({ row }) => {
        const s = row.original
        return (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {s.email_verified && (
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Verified
              </span>
            )}
            {s.mfa_enabled && (
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                MFA
              </span>
            )}
          </div>
        )
      },
    },
  ]

  if (canManage) {
    cols.push({
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => {
        const s = row.original
        const isActive = s.status === 'active'
        return (
          <div className="flex justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="icon" variant="ghost" aria-label="Staff actions">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {isActive ? (
                  <DropdownMenuItem onClick={() => onSetStatus(s, 'disabled')}>
                    <Pause className="h-4 w-4" />
                    Suspend
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem onClick={() => onSetStatus(s, 'active')}>
                    <Play className="h-4 w-4" />
                    Activate
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => onRemove(s)}
                >
                  <Trash2 className="h-4 w-4" />
                  Remove
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )
      },
    })
  }

  return cols
}
