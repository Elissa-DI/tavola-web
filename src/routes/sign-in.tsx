import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { AuthCard } from '@/features/auth/components/auth-card'
import { LoginForm } from '@/features/auth/components/login-form'

export const Route = createFileRoute('/sign-in')({
  component: SignInPage,
})

function SignInPage() {
  return (
    <>
      <Seo title="Sign in" noindex />
      <AuthCard
        title="Sign in to Tavola"
        description="Enter your venue and credentials to continue."
      >
        <LoginForm />
      </AuthCard>
    </>
  )
}
