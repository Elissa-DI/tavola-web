import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { AuthCard } from '@/features/auth/components/auth-card'
import { VerifyEmailView } from '@/features/auth/components/verify-email-view'

interface VerifyEmailSearch {
  token?: string
}

export const Route = createFileRoute('/verify-email')({
  validateSearch: (search: Record<string, unknown>): VerifyEmailSearch => ({
    token: typeof search.token === 'string' ? search.token : undefined,
  }),
  component: VerifyEmailPage,
})

function VerifyEmailPage() {
  const { token } = Route.useSearch()
  return (
    <>
      <Seo title="Verify email" noindex />
      <AuthCard title="Email verification">
        <VerifyEmailView token={token} />
      </AuthCard>
    </>
  )
}
