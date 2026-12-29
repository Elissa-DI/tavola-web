import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { ItemFormPage } from '@/features/menu'

export const Route = createFileRoute('/_authenticated/menu/$itemId/edit')({
  component: EditDishPage,
})

function EditDishPage() {
  const { itemId } = Route.useParams()
  return (
    <>
      <Seo title="Edit dish" noindex />
      <ItemFormPage key={itemId} itemId={itemId} />
    </>
  )
}
