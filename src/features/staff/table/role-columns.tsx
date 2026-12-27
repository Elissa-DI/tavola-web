import type { ColumnDef } from '@tanstack/react-table'
import { Lock, ShieldCheck } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import type { Role } from '@/features/staff/interfaces'

export const roleColumns: ColumnDef<Role>[] = [
  {
    accessorKey: 'name',
    header: 'Role',
    cell: ({ row }) => {
      const r = row.original
      return (
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 font-medium">
              {r.name}
              {r.is_system && (
                <Badge variant="outline" className="gap-1 text-muted-foreground">
                  <Lock className="h-3 w-3" />
                  System
                </Badge>
              )}
            </div>
            {r.description && (
              <div className="line-clamp-1 text-xs text-muted-foreground">
                {r.description}
              </div>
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
      const count = row.original.permissions?.length ?? 0
      return (
        <Badge variant="secondary">
          {count} permission{count === 1 ? '' : 's'}
        </Badge>
      )
    },
  },
]
