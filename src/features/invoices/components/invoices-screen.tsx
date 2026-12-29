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
import { getApiErrorMessage } from '@/lib/api-error'
import { hasPermission } from '@/lib/access-control'
import { usePermissions } from '@/store/store.hooks'

import { useInvoices } from '@/features/invoices/hooks/use-invoices'
import { invoiceColumns } from '@/features/invoices/table/invoices-columns'
import { CreateInvoiceDialog } from '@/features/invoices/components/invoice-action-dialogs'
import { formatCents } from '@/features/invoices/format'
import { INVOICE_FILTERS, INVOICE_SORTS } from '@/features/invoices/table/invoices-filters'

export function InvoicesScreen() {
  const perms = usePermissions()
  const canManage = hasPermission(perms, 'invoices.manage')
  const navigate = useNavigate()

  const [createOpen, setCreateOpen] = useState(false)

  const listQuery = useInvoices()
  const all = useMemo(() => listQuery.data ?? [], [listQuery.data])
  const currency = all[0]?.currency || 'USD'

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

      <StatGrid stats={stats} loading={listQuery.isLoading} />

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
          data={all}
          loading={listQuery.isLoading}
          searchColumn="number"
          searchPlaceholder="Search by number…"
          onRowClick={(row) => openDetail(row.id)}
          filters={INVOICE_FILTERS}
          sorts={INVOICE_SORTS}
          emptyState={
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <div className="rounded-full bg-primary/10 p-4 text-primary">
                <Receipt className="h-7 w-7" />
              </div>
              <div>
                <p className="font-medium">No invoices yet</p>
                <p className="text-sm text-muted-foreground">
                  Invoices appear here as orders are billed.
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
