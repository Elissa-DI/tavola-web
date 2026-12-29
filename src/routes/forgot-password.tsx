import { createFileRoute, Link } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { AuthLayout } from '@/features/auth/components/auth-layout'
import { ForgotPasswordForm } from '@/features/auth/components/forgot-password-form'

export const Route = createFileRoute('/forgot-password')({
  component: ForgotPasswordPage,
})

function ForgotPasswordPage() {
  return (
    <>
      <Seo title="Forgot password" noindex />
      <AuthLayout
        title="Reset your password"
        description="We'll email a link to set a new password."
        footer={
          <>
            Remembered it?{' '}
            <Link
              to="/sign-in"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Back to sign in
            </Link>
          </>
        }
      >
        <ForgotPasswordForm />
      </AuthLayout>
    </>
  )
}
