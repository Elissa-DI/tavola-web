import { createFileRoute } from '@tanstack/react-router'

import { PageHeader } from '@/components/page-header'
import { Seo } from '@/components/seo'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { ChangePasswordForm } from '@/features/auth/components/change-password-form'
import { useMustChangePassword } from '@/store/store.hooks'

export const Route = createFileRoute('/_authenticated/change-password')({
  component: ChangePasswordPage,
})

function ChangePasswordPage() {
  const mustChange = useMustChangePassword()

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <Seo title="Change password" noindex />
      <PageHeader
        title="Change password"
        description={
          mustChange
            ? 'Set a new password to finish securing your account before you continue.'
            : 'Update the password you use to sign in.'
        }
      />
      <Card>
        <CardHeader>
          <CardTitle className="text-base">New password</CardTitle>
          <CardDescription>
            Changing your password signs out your other active sessions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm />
        </CardContent>
      </Card>
    </div>
  )
}
