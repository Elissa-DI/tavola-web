import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { InvoiceDetail } from '@/features/invoices'

export const Route = createFileRoute('/_authenticated/invoices/$invoiceId')({
  component: InvoiceDetailPage,
})

function InvoiceDetailPage() {
  const { invoiceId } = Route.useParams()
  return (
    <>
      <Seo title="Invoice" noindex />
      <InvoiceDetail invoiceId={invoiceId} />
    </>
  )
}
