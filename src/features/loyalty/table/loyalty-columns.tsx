import type { ColumnDef } from '@tanstack/react-table'
import {
  Gift,
  MoreHorizontal,
  Pencil,
  Power,
  Sparkles,
  Tag,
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
import {
  formatCents,
  formatDate,
  programTypeLabel,
  stageMeta,
} from '@/features/loyalty/format'
import type { Guest, LoyaltyProgram, Promotion } from '@/features/loyalty/interfaces'

// ── Programs ────────────────────────────────────────────────────────────────
export interface ProgramActions {
  canManage: boolean
  onEdit: (p: LoyaltyProgram) => void
  onToggle: (p: LoyaltyProgram) => void
  onDelete: (p: LoyaltyProgram) => void
}

export function programColumns(a: ProgramActions): ColumnDef<LoyaltyProgram>[] {
  const cols: ColumnDef<LoyaltyProgram>[] = [
    {
      accessorKey: 'name',
      header: 'Program',
      cell: ({ row }) => {
        const p = row.original
        return (
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Sparkles className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="font-medium">{p.name}</div>
              {p.description && (
                <div className="line-clamp-1 text-xs text-muted-foreground">
                  {p.description}
                </div>
              )}
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: 'type',
      header: 'Type',
      cell: ({ row }) => <Badge variant="secondary">{programTypeLabel(row.original.type)}</Badge>,
    },
    {
      accessorKey: 'active',
      header: 'Status',
      cell: ({ row }) => (
        <Badge variant={row.original.active ? 'default' : 'outline'}>
          {row.original.active ? 'Active' : 'Paused'}
        </Badge>
      ),
    },
    {
      id: 'schedule',
      header: 'Schedule',
      cell: ({ row }) => {
        const p = row.original
        if (!p.starts_at && !p.ends_at)
          return <span className="text-muted-foreground">Always on</span>
        return (
          <span className="text-xs text-muted-foreground">
            {formatDate(p.starts_at)} → {formatDate(p.ends_at)}
          </span>
        )
      },
    },
  ]
  if (a.canManage) {
    cols.push({
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => {
        const p = row.original
        return (
          <RowActions>
            <DropdownMenuItem onClick={() => a.onEdit(p)}>
              <Pencil className="h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => a.onToggle(p)}>
              <Power className="h-4 w-4" />
              {p.active ? 'Pause' : 'Activate'}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => a.onDelete(p)}
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </RowActions>
        )
      },
    })
  }
  return cols
}

// ── Promotions ────────────────────────────────────────────────────────────────
export interface PromotionActions {
  canManage: boolean
  currency: string
  onEdit: (p: Promotion) => void
  onDelete: (p: Promotion) => void
}

export function promotionColumns(a: PromotionActions): ColumnDef<Promotion>[] {
  const cols: ColumnDef<Promotion>[] = [
    {
      accessorKey: 'name',
      header: 'Promotion',
      cell: ({ row }) => {
        const p = row.original
        return (
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-champagne/40 text-champagne-foreground">
              <Tag className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="font-medium">{p.name}</div>
              {p.code && (
                <code className="rounded bg-muted px-1.5 py-0.5 text-xs">{p.code}</code>
              )}
            </div>
          </div>
        )
      },
    },
    {
      id: 'value',
      header: 'Value',
      cell: ({ row }) => {
        const p = row.original
        return (
          <span className="font-medium tabular-nums">
            {p.kind === 'percent'
              ? `${(p.percent_bps / 100).toFixed(p.percent_bps % 100 ? 2 : 0)}%`
              : formatCents(p.amount_cents, a.currency)}
          </span>
        )
      },
    },
    {
      id: 'usage',
      header: 'Used',
      cell: ({ row }) => {
        const p = row.original
        return (
          <span className="text-muted-foreground tabular-nums">
            {p.used_count}
            {p.usage_limit > 0 ? ` / ${p.usage_limit}` : ''}
          </span>
        )
      },
    },
    {
      accessorKey: 'active',
      header: 'Status',
      cell: ({ row }) => {
        const p = row.original
        return (
          <div className="flex flex-wrap gap-1">
            <Badge variant={p.active ? 'default' : 'outline'}>
              {p.active ? 'Active' : 'Inactive'}
            </Badge>
            {p.auto_apply && <Badge variant="secondary">Auto</Badge>}
          </div>
        )
      },
    },
  ]
  if (a.canManage) {
    cols.push({
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => {
        const p = row.original
        return (
          <RowActions>
            <DropdownMenuItem onClick={() => a.onEdit(p)}>
              <Pencil className="h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => a.onDelete(p)}
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </RowActions>
        )
      },
    })
  }
  return cols
}

// ── Guests ──────────────────────────────────────────────────────────────────
export interface GuestActions {
  canManage: boolean
  currency: string
  onView: (g: Guest) => void
  onEdit: (g: Guest) => void
  onDelete: (g: Guest) => void
}

export function guestColumns(a: GuestActions): ColumnDef<Guest>[] {
  const cols: ColumnDef<Guest>[] = [
    {
      id: 'name',
      header: 'Guest',
      accessorFn: (g) => g.name || g.email || g.phone || '',
      cell: ({ row }) => {
        const g = row.original
        return (
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
              <UserIcon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="font-medium">{g.name || 'Guest'}</div>
              <div className="truncate text-xs text-muted-foreground">
                {g.email || g.phone || '—'}
              </div>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: 'stage',
      header: 'Stage',
      cell: ({ row }) => {
        const m = stageMeta(row.original.stage)
        return (
          <Badge variant="outline" className={cn('border-transparent', m.accent)}>
            {m.label}
          </Badge>
        )
      },
    },
    {
      accessorKey: 'visit_count',
      header: () => <div className="text-right">Visits</div>,
      cell: ({ row }) => (
        <div className="text-right tabular-nums">{row.original.visit_count}</div>
      ),
    },
    {
      accessorKey: 'total_spent_cents',
      header: () => <div className="text-right">Spent</div>,
      cell: ({ row }) => (
        <div className="text-right tabular-nums">
          {formatCents(row.original.total_spent_cents, a.currency)}
        </div>
      ),
    },
    {
      accessorKey: 'points_balance',
      header: () => <div className="text-right">Points</div>,
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-1 tabular-nums">
          <Gift className="h-3.5 w-3.5 text-primary" />
          {row.original.points_balance}
        </div>
      ),
    },
  ]
  cols.push({
    id: 'actions',
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => {
      const g = row.original
      return (
        <RowActions>
          <DropdownMenuItem onClick={() => a.onView(g)}>
            <Sparkles className="h-4 w-4" />
            View &amp; rewards
          </DropdownMenuItem>
          {a.canManage && (
            <>
              <DropdownMenuItem onClick={() => a.onEdit(g)}>
                <Pencil className="h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => a.onDelete(g)}
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </>
          )}
        </RowActions>
      )
    },
  })
  return cols
}

function RowActions({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="icon" variant="ghost" aria-label="Row actions">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">{children}</DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
