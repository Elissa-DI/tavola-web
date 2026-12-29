import type { ColumnDef } from '@tanstack/react-table'
import { KeyRound, Lock, ShieldCheck, Users } from 'lucide-react'

import type { SortOption, TableFilter } from '@/components/data-table'
import { Badge } from '@/components/ui/badge'
import { PERMISSION_GROUPS, type Role } from '@/features/staff/interfaces'

/** A role with how many people hold it, when the viewer may see staff. */
export interface RoleRow extends Role {
  people?: number
}

const permissionCount = (r: RoleRow) => r.permissions?.length ?? 0

export const roleFilters: TableFilter<RoleRow>[] = [
  {
    id: 'kind',
    label: 'Type',
    type: 'select',
    icon: Lock,
    options: [
      { value: 'system', label: 'Built in' },
      { value: 'custom', label: 'Made by you' },
    ],
    value: (r) => (r.is_system ? 'system' : 'custom'),
  },
  {
    id: 'area',
    label: 'Gives access to',
    type: 'select',
    icon: KeyRound,
    options: PERMISSION_GROUPS.map((g) => ({ value: g.resource, label: g.label })),
    value: (r) => [...new Set((r.permissions ?? []).map((p) => p.split('.')[0]))],
  },
  { id: 'count', label: 'Number of permissions', type: 'number', icon: ShieldCheck, value: permissionCount },
  { id: 'people', label: 'People with it', type: 'number', icon: Users, value: (r) => r.people },
]

export const roleSorts: SortOption<RoleRow>[] = [
  { id: 'name', label: 'Name', value: (r) => r.name },
  { id: 'count', label: 'Number of permissions', value: permissionCount },
  { id: 'people', label: 'People with it', value: (r) => r.people },
]

export const roleColumns: ColumnDef<RoleRow>[] = [
  {
    accessorKey: 'name',
    header: 'Role',
    cell: ({ row }) => {
      const r = row.original
      return (
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 font-medium">
              {r.name}
              {r.is_system && (
                <Badge variant="outline" className="gap-1 text-muted-foreground">
                  <Lock className="h-3 w-3" />
                  Built in
                </Badge>
              )}
            </div>
            {r.description && (
              <div className="line-clamp-1 text-xs text-muted-foreground">{r.description}</div>
            )}
          </div>
        </div>
      )
    },
  },
  {
    id: 'permissions',
    header: 'Permissions',
    cell: ({ row }) => {
      const count = permissionCount(row.original)
      return (
        <Badge variant="secondary">
          {count} permission{count === 1 ? '' : 's'}
        </Badge>
      )
    },
  },
  {
    id: 'people',
    header: 'People',
    cell: ({ row }) => (
      <span className="tabular-nums text-muted-foreground">{row.original.people ?? 'Hidden'}</span>
    ),
  },
]
