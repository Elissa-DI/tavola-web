import { Navigate } from '@tanstack/react-router'
import { LogOut } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { AuthLayout } from '@/features/auth/components/auth-layout'
import { usePlatformSignOut } from '@/features/platform/hooks/use-platform-auth'
import { useAppSelector } from '@/store/store.hooks'
import { AdminPasswordForm } from './admin-password-form'

/** Only for a temporary password. Later it is a dialog in the console. */
export function AdminChangePassword() {
  const { mustChangePassword, admin } = useAppSelector((s) => s.platform)
  const signOut = usePlatformSignOut()
  if (admin && !mustChangePassword) return <Navigate to="/admin/profile" replace />

  return (
    <AuthLayout
      plane="platform"
      title="Choose your own password"
      description="You signed in with a temporary password. Replace it to open the console. You will sign in again afterwards."
      footer={
        <Button variant="link" disabled={signOut.isPending} onClick={() => signOut.mutate()}>
          <LogOut /> Sign out
        </Button>
      }
    >
      <AdminPasswordForm />
    </AuthLayout>
  )
}
