import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { TablesScreen } from '@/features/tables'

export const Route = createFileRoute('/_authenticated/tables')({
  component: TablesPage,
})

function TablesPage() {
  return (
    <>
      <Seo title="Tables & Rooms" noindex />
      <TablesScreen />
    </>
  )
}
