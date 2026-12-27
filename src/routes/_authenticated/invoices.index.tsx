import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { InvoicesScreen } from '@/features/invoices'

export const Route = createFileRoute('/_authenticated/invoices/')({
  component: InvoicesPage,
})

function InvoicesPage() {
  return (
    <>
      <Seo title="Invoices" noindex />
      <InvoicesScreen />
    </>
  )
}
