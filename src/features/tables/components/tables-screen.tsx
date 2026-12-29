import { useMemo, useState } from 'react'
import { Armchair, BadgeCheck, LayoutGrid, Plus, Wrench } from 'lucide-react'
import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
import { DataTable } from '@/components/data-table'
import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { Button } from '@/components/ui/button'
import { StarterButton } from '@/features/starter'
import { getApiErrorMessage } from '@/lib/api-error'
import { hasPermission } from '@/lib/access-control'
import { usePermissions } from '@/store/store.hooks'
import {
  useDeleteTable,
  useReleaseTable,
  useTables,
} from '../hooks/use-tables'
import type { Table } from '../interfaces'
import { tableColumns } from '../table/table-columns'
import { TABLE_SORTS, tableFilters } from '../table/table-filters'
import { TableFormDialog } from './table-form-dialog'
import { TableQrDialog } from './table-qr-dialog'
import { TableStateDialog } from './table-state-dialog'

export function TablesScreen() {
  const perms = usePermissions()
  const canManage = hasPermission(perms, 'tables.manage')
  const confirm = useConfirm()

  const tablesQuery = useTables()
  const deleteMut = useDeleteTable()
  const releaseMut = useReleaseTable()
  const tables = useMemo(() => tablesQuery.data ?? [], [tablesQuery.data])
  const filters = useMemo(() => tableFilters(tables), [tables])

  const [formOpen, setFormOpen] = useState(false)
  const [editTable, setEditTable] = useState<Table | null>(null)
  const [stateOpen, setStateOpen] = useState(false)
  const [stateTable, setStateTable] = useState<Table | null>(null)
  const [qrOpen, setQrOpen] = useState(false)
  const [qrTable, setQrTable] = useState<Table | null>(null)

  const available = tables.filter((t) => t.state === 'available').length
  const seated = tables.filter(
    (t) => t.state === 'seated' || t.state === 'ordering' || t.state === 'bill_requested',
  ).length
  const outOfService = tables.filter((t) => t.state === 'out_of_service').length

  const releaseTable = async (table: Table) => {
    const ok = await confirm({
      title: `Release ${table.label}?`,
      description:
        table.state === 'ordering' || table.state === 'seated'
          ? 'This table may still have guests or an unpaid order. Releasing it does not cancel or bill the order. A table frees itself once its bill is paid.'
          : 'The space returns to available immediately.',
      confirmLabel: 'Release',
    })
    if (!ok) return
    try {
      await releaseMut.mutateAsync(table.id)
      toast.success(`${table.label} released`)
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not release the space'))
    }
  }

  const removeTable = async (table: Table) => {
    const ok = await confirm({
      title: `Delete ${table.label}?`,
      description: 'This removes the space and its QR code. This cannot be undone.',
      tone: 'destructive',
      confirmLabel: 'Delete space',
    })
    if (!ok) return
    try {
      await deleteMut.mutateAsync(table.id)
      toast.success(`${table.label} deleted`)
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not delete the space'))
    }
  }

  const columns = useMemo(
    () =>
      tableColumns({
        canManage,
        onShowQr: (table) => {
          setQrTable(table)
          setQrOpen(true)
        },
        onEdit: (table) => {
          setEditTable(table)
          setFormOpen(true)
        },
        onSetState: (table) => {
          setStateTable(table)
          setStateOpen(true)
        },
        onRelease: releaseTable,
        onDelete: removeTable,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [canManage],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tables & Rooms"
        description="Floor zones, capacity, QR codes and live service state."
        actions={
          canManage ? (
            <div className="flex flex-wrap gap-2">
              <StarterButton kind="tables" count={tablesQuery.data?.length} />
              <Button
                onClick={() => {
                  setEditTable(null)
                  setFormOpen(true)
                }}
              >
                <Plus className="h-4 w-4" /> New space
              </Button>
            </div>
          ) : undefined
        }
      />

      <StatGrid
        loading={tablesQuery.isLoading}
        stats={[
          { label: 'Total spaces', value: tables.length, icon: LayoutGrid, accent: 'primary' },
          { label: 'Available', value: available, icon: BadgeCheck, accent: 'emerald' },
          { label: 'In service', value: seated, icon: Armchair, accent: 'amber' },
          { label: 'Out of service', value: outOfService, icon: Wrench, accent: 'rose' },
        ]}
      />

      <DataTable
        columns={columns}
        data={tables}
        loading={tablesQuery.isLoading}
        searchColumn="label"
        searchPlaceholder="Search spaces, e.g. Table 4"
        filters={filters}
        sorts={TABLE_SORTS}
        emptyState={
          <div className="flex min-h-40 flex-col items-center justify-center gap-3 px-4 py-6 text-center text-sm text-muted-foreground">
            <LayoutGrid className="h-6 w-6" />
            {tablesQuery.isError
              ? getApiErrorMessage(tablesQuery.error, 'Could not load tables')
              : canManage
                ? 'No tables or rooms yet. Start from suggestions or add your own.'
                : 'No tables or rooms yet.'}
            {canManage && !tablesQuery.isError && (
              <StarterButton kind="tables" count={tablesQuery.data?.length} />
            )}
          </div>
        }
      />

      <TableFormDialog open={formOpen} onOpenChange={setFormOpen} table={editTable} />
      <TableStateDialog open={stateOpen} onOpenChange={setStateOpen} table={stateTable} />
      <TableQrDialog open={qrOpen} onOpenChange={setQrOpen} table={qrTable} />
    </div>
  )
}
