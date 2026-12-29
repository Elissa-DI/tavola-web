import { CircleX, History, KeyRound, Users } from 'lucide-react'

import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { useAuditStats } from '@/features/audit/hooks/use-audits'
import type { AuditSource } from '@/features/audit/interfaces'
import { AuditTable, useAuditTable } from './audit-table'

interface AuditsScreenProps {
  source: AuditSource
  /** Offers a venue filter (platform console only). */
  venues?: { id: string; name: string }[]
  initialVenue?: string
}

/** The audit trail of the venue, or of all of Tavola in the console. */
export function AuditsScreen({ source, venues, initialVenue }: AuditsScreenProps) {
  const table = useAuditTable(source, undefined, initialVenue)
  const stats = useAuditStats(source, table.filterParams)
  const figure = (value?: number) => value?.toLocaleString() ?? '—'

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audits"
        description={
          source === 'platform'
            ? 'Every change and sign-in on Tavola: who did it, where, and how it ended.'
            : 'Every change and sign-in in your venue: who did it, when, and how it ended.'
        }
      />
      <StatGrid
        loading={stats.isPending}
        stats={[
          { label: 'Entries', value: figure(stats.data?.total), icon: History, accent: 'primary' },
          { label: 'People', value: figure(stats.data?.actors), icon: Users, accent: 'sky' },
          { label: 'Failed', value: figure(stats.data?.failed), icon: CircleX, accent: 'rose' },
          {
            label: 'Failed sign-ins',
            value: figure(stats.data?.failed_sign_ins),
            icon: KeyRound,
            accent: 'amber',
          },
        ]}
      />
      <AuditTable source={source} table={table} venues={venues} />
    </div>
  )
}
