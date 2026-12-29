import { AlertTriangle, CalendarDays, CircleCheck, Clock, Download, History, RefreshCw, Store, User, Zap } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'

import type { FilterValue, RangeValue } from '@/components/data-table/filters'
import { Button } from '@/components/ui/button'
import {
  useAuditActions,
  useAudits,
  useExportAudits,
} from '@/features/audit/hooks/use-audits'
import {
  ACTOR_TYPES,
  type AuditEntry,
  type AuditSource,
  EXPORT_LIMIT,
} from '@/features/audit/interfaces'
import {
  choices,
  dayRange,
  serverFilter,
  serverSort,
  useServerTable,
} from '@/features/audit/lib/server-table'
import {
  ACTOR_META,
  platformAuditColumns,
  venueAuditColumns,
} from '@/features/audit/table/audit-columns'
import { getApiErrorMessage } from '@/lib/api-error'
import { AuditDetailSheet } from './audit-detail-sheet'
import { ServerTable } from './server-table'

function toParams(id: string, value: FilterValue): [string, string][] {
  if (id === 'date') return dayRange('from', 'to', value)
  if (id === 'time') {
    const { from, to } = value as RangeValue
    return [
      ...(from ? ([['time_from', from]] as [string, string][]) : []),
      ...(to ? ([['time_to', to]] as [string, string][]) : []),
      ['tz', Intl.DateTimeFormat().resolvedOptions().timeZone],
    ]
  }
  return choices(id, value)
}

const SORTS = [
  serverSort('time', 'Time'),
  serverSort('actor', 'Who'),
  serverSort('action', 'Action'),
  serverSort('status', 'Status code'),
]
const PLATFORM_SORTS = [...SORTS, serverSort('venue', 'Venue')]

/** Filter, table and export state of an audit listing. */
export function useAuditTable(source: AuditSource, person?: string, venue?: string) {
  return useServerTable(toParams, {
    fixed: person ? `person=${person}` : '',
    initialFilters: { values: venue ? { venue: [venue] } : {} },
  })
}

interface AuditTableProps {
  source: AuditSource
  table: ReturnType<typeof useAuditTable>
  venues?: { id: string; name: string }[]
}

export function AuditTable({ source, table, venues }: AuditTableProps) {
  const query = useAudits(source, table.params)
  const { data: actions } = useAuditActions(source)
  const exportCsv = useExportAudits(source)
  const [open, setOpen] = useState<AuditEntry | null>(null)
  const total = query.data?.total ?? 0

  const filters = useMemo(
    () => [
      serverFilter<AuditEntry>({ id: 'date', label: 'Date', type: 'date', icon: CalendarDays }),
      serverFilter<AuditEntry>({ id: 'time', label: 'Hours of the day', type: 'time', icon: Clock }),
      serverFilter<AuditEntry>({
        id: 'outcome',
        label: 'Result',
        type: 'select',
        icon: CircleCheck,
        options: [
          { value: 'success', label: 'Success' },
          { value: 'failed', label: 'Failed' },
        ],
      }),
      serverFilter<AuditEntry>({
        id: 'actor_type',
        label: 'Who',
        type: 'select',
        icon: User,
        options: ACTOR_TYPES.map((value) => ({ value, label: ACTOR_META[value].label })),
      }),
      ...(venues
        ? [
            serverFilter<AuditEntry>({
              id: 'venue',
              label: 'Venue',
              type: 'select',
              icon: Store,
              options: venues.map((v) => ({ value: v.id, label: v.name })),
            }),
          ]
        : []),
      serverFilter<AuditEntry>({
        id: 'action',
        label: 'Action',
        type: 'select',
        icon: Zap,
        options: (actions ?? []).map((value) => ({ value, label: value })),
      }),
    ],
    [actions, venues],
  )

  const download = async () => {
    try {
      await exportCsv.mutateAsync(table.filterParams)
      if (total > EXPORT_LIMIT) {
        toast.info(
          `The file has the newest ${EXPORT_LIMIT.toLocaleString()} of ${total.toLocaleString()} entries. Narrow the filters to get the rest.`,
        )
      } else {
        toast.success('Audits exported')
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not export the audits'))
    }
  }

  return (
    <>
      <ServerTable
        columns={source === 'platform' ? platformAuditColumns : venueAuditColumns}
        rows={query.data?.rows}
        total={total}
        loading={query.isPending}
        refreshing={query.isPlaceholderData}
        state={table.state}
        onStateChange={table.setState}
        searchPlaceholder="Search by person or action…"
        filters={filters}
        sorts={source === 'platform' ? PLATFORM_SORTS : SORTS}
        toolbar={
          <Button
            variant="outline"
            className="h-10"
            disabled={exportCsv.isPending || total === 0}
            onClick={() => void download()}
          >
            <Download /> {exportCsv.isPending ? 'Exporting…' : 'Export CSV'}
          </Button>
        }
        onRowClick={setOpen}
        failed={query.isError}
        emptyState={
          query.isError ? (
            <div
              role="alert"
              className="flex h-40 flex-col items-center justify-center gap-3 px-6 text-center text-sm"
            >
              <AlertTriangle className="h-6 w-6 text-muted-foreground" aria-hidden />
              {getApiErrorMessage(query.error, 'Could not load the audits.')}
              <Button variant="outline" size="sm" onClick={() => void query.refetch()}>
                <RefreshCw /> Try again
              </Button>
            </div>
          ) : (
            <div className="flex h-40 flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
              <History className="h-6 w-6" aria-hidden />
              Nothing has been recorded yet.
            </div>
          )
        }
      />
      <AuditDetailSheet entry={open} source={source} onClose={() => setOpen(null)} />
    </>
  )
}
