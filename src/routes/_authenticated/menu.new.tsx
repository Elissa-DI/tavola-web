import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { ItemFormPage } from '@/features/menu'

export const Route = createFileRoute('/_authenticated/menu/new')({
  component: NewDishPage,
})

function NewDishPage() {
  return (
    <>
      <Seo title="New dish" noindex />
      <ItemFormPage />
    </>
  )
}
