import { createFileRoute } from '@tanstack/react-router'

import { GuestMenuPage } from '@/features/guest'

/** The address printed in a table's QR code: the menu plus ordering and "call a waiter". */
export const Route = createFileRoute('/v/$slug/t/$code')({
  component: TableMenuRoute,
})

function TableMenuRoute() {
  const { slug, code } = Route.useParams()
  return <GuestMenuPage key={`${slug}/${code}`} slug={slug} code={code} />
}
