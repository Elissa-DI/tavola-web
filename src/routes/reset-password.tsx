import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { AuthCard } from '@/features/auth/components/auth-card'
import { ResetPasswordForm } from '@/features/auth/components/reset-password-form'

interface ResetSearch {
  token?: string
}

export const Route = createFileRoute('/reset-password')({
  validateSearch: (search: Record<string, unknown>): ResetSearch => ({
    token: typeof search.token === 'string' ? search.token : undefined,
  }),
  component: ResetPasswordPage,
})

function ResetPasswordPage() {
  const { token } = Route.useSearch()
  return (
    <>
      <Seo title="Reset password" noindex />
      <AuthCard
        title="Choose a new password"
        description="Pick a strong password you haven't used here before."
      >
        <ResetPasswordForm token={token} mode="reset" />
      </AuthCard>
    </>
  )
}
