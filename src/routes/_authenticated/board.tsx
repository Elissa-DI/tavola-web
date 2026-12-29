import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { BoardScreen } from '@/features/orders'

export const Route = createFileRoute('/_authenticated/board')({
  // ?order=<id> points at one order's ticket, from a notification.
  validateSearch: (search: Record<string, unknown>): { order?: string } =>
    typeof search.order === 'string' ? { order: search.order } : {},
  component: BoardPage,
})

function BoardPage() {
  const { order } = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <>
      <Seo title="Station board" noindex />
      <BoardScreen
        orderId={order}
        onShown={() => void navigate({ search: {}, replace: true })}
      />
    </>
  )
}
