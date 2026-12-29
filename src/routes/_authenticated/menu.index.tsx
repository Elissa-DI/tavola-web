import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { MenuScreen } from '@/features/menu'

export const Route = createFileRoute('/_authenticated/menu/')({
  component: MenuPage,
})

function MenuPage() {
  return (
    <>
      <Seo title="Menu" noindex />
      <MenuScreen />
    </>
  )
}
