import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { ItemDetail } from '@/features/menu'

export const Route = createFileRoute('/_authenticated/menu/$itemId/')({
  component: DishPage,
})

function DishPage() {
  const { itemId } = Route.useParams()
  return (
    <>
      <Seo title="Dish" noindex />
      <ItemDetail itemId={itemId} />
    </>
  )
}
