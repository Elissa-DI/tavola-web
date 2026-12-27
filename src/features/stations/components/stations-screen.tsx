import { useMemo, useState } from 'react'
import { ChefHat, CircleCheck, Plus, Server, Wine } from 'lucide-react'
import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
import { DataTable } from '@/components/data-table'
import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { Button } from '@/components/ui/button'
import { useItems } from '@/features/menu'
import { getApiErrorMessage } from '@/lib/api-error'
import { hasPermission } from '@/lib/access-control'
import { usePermissions } from '@/store/store.hooks'
import { useDeleteStation, useStations } from '../hooks/use-stations'
import type { Station } from '../interfaces'
import { stationColumns } from '../table/station-columns'
import { StationFormDialog } from './station-form-dialog'

export function StationsScreen() {
  const perms = usePermissions()
  const canManage = hasPermission(perms, 'stations.manage')
  const confirm = useConfirm()

  const stationsQuery = useStations()
  const itemsQuery = useItems()
  const deleteMut = useDeleteStation()
  const stations = stationsQuery.data ?? []
  const items = useMemo(() => itemsQuery.data ?? [], [itemsQuery.data])

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editStation, setEditStation] = useState<Station | null>(null)

  const itemCount = useMemo(() => {
    const counts = new Map<string, number>()
    for (const i of items) {
      if (i.station_id) counts.set(i.station_id, (counts.get(i.station_id) ?? 0) + 1)
    }
    return (stationId: string) => counts.get(stationId) ?? 0
  }, [items])

  const kitchens = stations.filter((s) => s.kind === 'kitchen').length
  const bars = stations.filter((s) => s.kind === 'bar').length
  const active = stations.filter((s) => s.active).length

  const removeStation = async (station: Station) => {
    const ok = await confirm({
      title: `Delete ${station.name}?`,
      description: 'Menu items routed here must be reassigned. This cannot be undone.',
      tone: 'destructive',
      confirmLabel: 'Delete station',
    })
    if (!ok) return
    try {
      await deleteMut.mutateAsync(station.id)
      toast.success(`${station.name} deleted`)
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not delete the station'))
    }
  }

  const columns = useMemo(
    () =>
      stationColumns({
        itemCount,
        canManage,
        onEdit: (station) => {
          setEditStation(station)
          setDialogOpen(true)
        },
        onDelete: removeStation,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [itemCount, canManage],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stations"
        description="Kitchen and bar service points that orders route to."
        actions={
          canManage ? (
            <Button
              onClick={() => {
                setEditStation(null)
                setDialogOpen(true)
              }}
            >
              <Plus className="h-4 w-4" /> New station
            </Button>
          ) : undefined
        }
      />

      <StatGrid
        loading={stationsQuery.isLoading}
        stats={[
          { label: 'Total stations', value: stations.length, icon: Server, accent: 'primary' },
          { label: 'Kitchens', value: kitchens, icon: ChefHat, accent: 'amber' },
          { label: 'Bars', value: bars, icon: Wine, accent: 'champagne' },
          { label: 'Active', value: active, icon: CircleCheck, accent: 'emerald' },
        ]}
      />

      <DataTable
        columns={columns}
        data={stations}
        loading={stationsQuery.isLoading}
        searchColumn="name"
        searchPlaceholder="Search stations…"
        emptyState={
          <div className="flex h-40 flex-col items-center justify-center gap-1 text-sm text-muted-foreground">
            <Server className="h-6 w-6" />
            {stationsQuery.isError
              ? getApiErrorMessage(stationsQuery.error, 'Could not load stations')
              : 'No stations yet.'}
          </div>
        }
      />

      <StationFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        station={editStation}
      />
    </div>
  )
}
