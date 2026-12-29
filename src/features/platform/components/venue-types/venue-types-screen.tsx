import type { ColumnDef } from '@tanstack/react-table'
import { Building2, CircleCheck, CircleDashed, Pencil, Plus, Shapes, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'

import { useConfirm } from '@/components/confirm-dialog'
import { DataTable, type SortOption, type TableFilter } from '@/components/data-table'
import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { Button } from '@/components/ui/button'
import { ErrorState } from '@/features/platform/components/shared/screen-state'
import { StatusBadge } from '@/features/platform/components/shared/status-badge'
import { useDeleteVenueType, useVenueTypes } from '@/features/platform/hooks/use-console'
import type { VenueTypeDef } from '@/features/platform/interfaces/console'
import { PACKAGE_META } from '@/features/platform/lib/meta'
import { run } from '@/features/platform/lib/run'
import { venueTypeIcon } from '@/features/platform/lib/venue-types'
import { VenueTypeDialog } from './venue-type-dialog'

const FILTERS: TableFilter<VenueTypeDef>[] = [
  {
    id: 'status',
    label: 'Status',
    type: 'select',
    icon: CircleCheck,
    options: [
      { value: 'active', label: 'Active' },
      { value: 'inactive', label: 'Inactive' },
    ],
    value: (t) => (t.active ? 'active' : 'inactive'),
  },
  {
    id: 'venues',
    label: 'Number of venues',
    type: 'number',
    icon: Building2,
    value: (t) => t.venues,
  },
]
const SORTS: SortOption<VenueTypeDef>[] = [
  { id: 'order', label: 'Order', value: (t) => t.sort_order },
  { id: 'name', label: 'Name', value: (t) => t.name },
  { id: 'venues', label: 'Venues', value: (t) => t.venues },
]

export function VenueTypesScreen() {
  const query = useVenueTypes()
  const remove = useDeleteVenueType()
  const confirm = useConfirm()
  const [target, setTarget] = useState<VenueTypeDef | 'new' | null>(null)
  const types = query.data

  const columns = useMemo<ColumnDef<VenueTypeDef>[]>(() => {
    const onDelete = async (type: VenueTypeDef) => {
      const ok = await confirm({
        title: `Delete ${type.name}?`,
        description: 'No venue uses it. It disappears from the list of types.',
        confirmLabel: 'Delete type',
        tone: 'destructive',
      })
      if (ok) {
        await run(
          remove.mutateAsync(type.key),
          `${type.name} deleted`,
          'Could not delete the venue type',
        )
      }
    }
    return [
      {
        id: 'type',
        accessorFn: (t) => `${t.name} ${t.key}`,
        header: 'Type',
        cell: ({ row: { original: t } }) => {
          const Icon = venueTypeIcon(t.icon)
          return (
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <div className="font-medium">{t.name}</div>
                <div className="font-mono text-xs text-muted-foreground">{t.key}</div>
              </div>
            </div>
          )
        },
      },
      {
        id: 'order',
        header: 'Order',
        cell: ({ row }) => <span className="tabular-nums">{row.original.sort_order}</span>,
      },
      {
        id: 'venues',
        header: 'Venues',
        cell: ({ row }) => <span className="tabular-nums">{row.original.venues}</span>,
      },
      {
        id: 'status',
        header: 'Status',
        cell: ({ row }) => (
          <StatusBadge meta={PACKAGE_META[row.original.active ? 'active' : 'inactive']} />
        ),
      },
      {
        id: 'actions',
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row: { original: t } }) => (
          <div className="flex justify-end gap-1">
            <Button
              size="icon"
              variant="ghost"
              title="Edit"
              aria-label={`Edit ${t.name}`}
              onClick={() => setTarget(t)}
            >
              <Pencil />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              title={t.venues > 0 ? 'In use: deactivate it instead' : 'Delete'}
              aria-label={`Delete ${t.name}`}
              disabled={t.venues > 0}
              onClick={() => void onDelete(t)}
            >
              <Trash2 className="text-destructive" />
            </Button>
          </div>
        ),
      },
    ]
  }, [confirm, remove])

  const count = (active: boolean) => types?.filter((t) => t.active === active).length ?? '—'

  return (
    <div className="space-y-6">
      <PageHeader
        title="Venue types"
        description="The kinds of venue you can choose when you create one."
        actions={
          <Button onClick={() => setTarget('new')}>
            <Plus /> New type
          </Button>
        }
      />
      <StatGrid
        loading={query.isPending}
        columns={3}
        stats={[
          { label: 'Types', value: types?.length ?? '—', icon: Shapes, accent: 'primary' },
          { label: 'Active', value: count(true), icon: CircleCheck, accent: 'emerald' },
          { label: 'Inactive', value: count(false), icon: CircleDashed, accent: 'amber' },
        ]}
      />
      <DataTable
        columns={columns}
        data={types ?? []}
        loading={query.isPending}
        searchColumn="type"
        searchPlaceholder="Search types…"
        filters={FILTERS}
        sorts={SORTS}
        onRowClick={setTarget}
        emptyState={
          query.isError ? (
            <ErrorState
              title="Could not load the venue types"
              error={query.error}
              onRetry={() => void query.refetch()}
            />
          ) : undefined
        }
      />
      <VenueTypeDialog
        target={target}
        nextOrder={Math.max(0, ...(types ?? []).map((t) => t.sort_order)) + 10}
        onClose={() => setTarget(null)}
      />
    </div>
  )
}
