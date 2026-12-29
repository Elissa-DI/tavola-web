import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { AuthLayout } from '@/features/auth/components/auth-layout'
import { ResetPasswordForm } from '@/features/auth/components/reset-password-form'

interface SetPasswordSearch {
  token?: string
}

export const Route = createFileRoute('/set-password')({
  validateSearch: (search: Record<string, unknown>): SetPasswordSearch => ({
    token: typeof search.token === 'string' ? search.token : undefined,
  }),
  component: SetPasswordPage,
})

function SetPasswordPage() {
  const { token } = Route.useSearch()
  return (
    <>
      <Seo title="Set your password" noindex />
      <AuthLayout
        title="Welcome to Tavola"
        description="Set a password to activate your account and sign in."
      >
        <ResetPasswordForm token={token} mode="set" />
      </AuthLayout>
    </>
  )
}
