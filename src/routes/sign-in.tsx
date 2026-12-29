import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { AuthLayout } from '@/features/auth/components/auth-layout'
import { LoginForm } from '@/features/auth/components/login-form'

export const Route = createFileRoute('/sign-in')({
  component: SignInPage,
})

function SignInPage() {
  return (
    <>
      <Seo title="Sign in" noindex />
      <AuthLayout
        title="Sign in to Tavola"
        description="Enter your venue and credentials to continue."
      >
        <LoginForm />
      </AuthLayout>
    </>
  )
}
