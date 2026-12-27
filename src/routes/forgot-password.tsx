import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { AuthCard } from '@/features/auth/components/auth-card'
import { ForgotPasswordForm } from '@/features/auth/components/forgot-password-form'

export const Route = createFileRoute('/forgot-password')({
  component: ForgotPasswordPage,
})

function ForgotPasswordPage() {
  return (
    <>
      <Seo title="Forgot password" noindex />
      <AuthCard
        title="Reset your password"
        description="We'll email a link to set a new password."
      >
        <ForgotPasswordForm />
      </AuthCard>
    </>
  )
}
