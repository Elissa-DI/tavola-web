import { Link } from '@tanstack/react-router'
import { KeyRound } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { DeactivateAccountCard } from '@/features/auth/components/deactivate-account-card'
import { LinkedAccountsCard } from '@/features/auth/components/linked-accounts-card'
import { MfaSection } from '@/features/auth/components/mfa-section'

/** Security settings: password, MFA, connected accounts and deactivation. */
export function SecurityView() {
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <KeyRound className="h-4 w-4 text-primary" />
            Password
          </CardTitle>
          <CardDescription>
            Change the password you use to sign in. Updating it signs out your
            other sessions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline">
            <Link to="/change-password">
              <KeyRound className="h-4 w-4" /> Change password
            </Link>
          </Button>
        </CardContent>
      </Card>

      <MfaSection />
      <LinkedAccountsCard />
      <DeactivateAccountCard />
    </div>
  )
}
