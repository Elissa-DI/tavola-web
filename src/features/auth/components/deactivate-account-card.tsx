import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { UserX } from 'lucide-react'
import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { clearSession } from '@/config/axios.config'
import { useDeleteAccount } from '@/features/auth/hooks/use-auth'
import { getApiErrorMessage } from '@/lib/api-error'

/**
 * DELETE /account deactivates the account and ends every session. It does not
 * erase the user's data (the backend says so), so the copy must not claim it.
 */
export function DeactivateAccountCard() {
  const remove = useDeleteAccount()
  const confirm = useConfirm()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const handleDeactivate = async () => {
    const ok = await confirm({
      title: 'Deactivate your account?',
      description:
        'You will be signed out everywhere and can no longer sign in to this venue. If you are the only owner, nobody will be able to manage it.',
      confirmLabel: 'Deactivate account',
      tone: 'destructive',
    })
    if (!ok) return
    try {
      await remove.mutateAsync()
      await navigate({ to: '/' })
      clearSession()
      queryClient.clear()
      toast.success('Your account has been deactivated')
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not deactivate your account'))
    }
  }

  return (
    <Card className="border-destructive/40">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <UserX className="h-4 w-4 text-destructive" />
          Deactivate account
        </CardTitle>
        <CardDescription>
          Ends your access to this venue. Your past activity stays in the venue's records.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button
          variant="destructive"
          disabled={remove.isPending}
          onClick={() => void handleDeactivate()}
        >
          <UserX className="h-4 w-4" />
          {remove.isPending ? 'Deactivating…' : 'Deactivate account'}
        </Button>
      </CardContent>
    </Card>
  )
}
