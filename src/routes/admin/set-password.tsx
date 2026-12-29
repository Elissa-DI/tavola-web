import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { AdminSetPassword } from '@/features/platform'

export const Route = createFileRoute('/admin/set-password')({
  validateSearch: (search): { token?: string } => ({
    token: typeof search.token === 'string' ? search.token : undefined,
  }),
  component: SetPasswordPage,
})

function SetPasswordPage() {
  const { token } = Route.useSearch()
  return (
    <>
      <Seo title="Choose your password · Platform" noindex />
      <AdminSetPassword token={token} />
    </>
  )
}
