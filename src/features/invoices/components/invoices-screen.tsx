import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import {
  CheckCircle2,
  Clock,
  Plus,
  Receipt,
  Undo2,
} from 'lucide-react'

import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { DataTable } from '@/components/data-table'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { getApiErrorMessage } from '@/lib/api-error'
import { hasPermission } from '@/lib/access-control'
import { usePermissions } from '@/store/store.hooks'

import { useInvoices } from '@/features/invoices/hooks/use-invoices'
import { invoiceColumns } from '@/features/invoices/table/invoices-columns'
import { CreateInvoiceDialog } from '@/features/invoices/components/invoice-action-dialogs'
import { formatCents } from '@/features/invoices/format'
import type { InvoiceStatus } from '@/features/invoices/interfaces'

type StatusFilter = InvoiceStatus | 'all'

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'draft', label: 'Draft' },
  { value: 'open', label: 'Open' },
  { value: 'paid', label: 'Paid' },
  { value: 'void', label: 'Void' },
  { value: 'refunded', label: 'Refunded' },
]

export function InvoicesScreen() {
  const perms = usePermissions()
  const canManage = hasPermission(perms, 'invoices.manage')
  const navigate = useNavigate()

  const [status, setStatus] = useState<StatusFilter>('all')
  const [createOpen, setCreateOpen] = useState(false)

  const filter = useMemo(() => (status === 'all' ? {} : { status }), [status])

  // Stats always reflect the full ledger; the table reflects the status filter.
  const allQuery = useInvoices({})
  const listQuery = useInvoices(filter)

  const all = useMemo(() => allQuery.data ?? [], [allQuery.data])
  const invoices = listQuery.data ?? []

  const currency = all[0]?.currency || invoices[0]?.currency || 'USD'

  const stats = useMemo(() => {
    const collected = all.reduce((s, i) => s + (i.amount_paid_cents ?? 0), 0)
    const outstanding = all
      .filter((i) => i.status === 'open' || i.status === 'draft')
      .reduce((s, i) => s + Math.max(i.total_cents - i.amount_paid_cents, 0), 0)
    const refunded = all.filter((i) => i.status === 'refunded').length
    return [
      {
        label: 'Invoices',
        value: all.length,
        icon: Receipt,
        accent: 'primary' as const,
        hint: 'All time',
      },
      {
        label: 'Collected',
        value: formatCents(collected, currency),
        icon: CheckCircle2,
        accent: 'emerald' as const,
        hint: 'Payments received',
      },
      {
        label: 'Outstanding',
        value: formatCents(outstanding, currency),
        icon: Clock,
        accent: 'amber' as const,
        hint: 'Open & draft balances',
      },
      {
        label: 'Refunded',
        value: refunded,
        icon: Undo2,
        accent: 'rose' as const,
        hint: 'Refunded invoices',
      },
    ]
  }, [all, currency])

  const openDetail = useCallback(
    (id: string) => navigate({ to: '/invoices/$invoiceId', params: { invoiceId: id } }),
    [navigate],
  )

  const columns = useMemo(() => invoiceColumns(openDetail), [openDetail])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices"
        description="Bills per order, payments, refunds and PDF receipts."
        actions={
          canManage ? (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              New invoice
            </Button>
          ) : undefined
        }
      />

      <StatGrid stats={stats} loading={allQuery.isLoading} />

      {listQuery.isError ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-sm text-destructive">
              {getApiErrorMessage(listQuery.error, 'Could not load invoices.')}
            </p>
            <Button variant="outline" onClick={() => listQuery.refetch()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : (
        <DataTable
          columns={columns}
          data={invoices}
          loading={listQuery.isLoading}
          searchColumn="number"
          searchPlaceholder="Search by number…"
          onRowClick={(row) => openDetail(row.id)}
          toolbar={
            <Select
              value={status}
              onValueChange={(v) => setStatus(v as StatusFilter)}
            >
              <SelectTrigger className="w-[160px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          }
          emptyState={
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <div className="rounded-full bg-primary/10 p-4 text-primary">
                <Receipt className="h-7 w-7" />
              </div>
              <div>
                <p className="font-medium">No invoices yet</p>
                <p className="text-sm text-muted-foreground">
                  {status === 'all'
                    ? 'Invoices appear here as orders are billed.'
                    : 'No invoices match this status.'}
                </p>
              </div>
            </div>
          }
        />
      )}

      {canManage && (
        <CreateInvoiceDialog open={createOpen} onOpenChange={setCreateOpen} />
      )}
    </div>
  )
}
