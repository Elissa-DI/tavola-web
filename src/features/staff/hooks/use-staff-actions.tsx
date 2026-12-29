import { toast } from 'sonner'

import { hasPermission } from '@/lib/access-control'
import { getApiErrorMessage } from '@/lib/api-error'
import { useCurrentUser, usePermissions, useRoles as useMyRoles } from '@/store/store.hooks'
import { useConfirm } from '@/components/confirm-dialog'
import {
  useForceLogout,
  useRemoveStaff,
  useResendInvite,
  useRestoreStaff,
  useSetStaffStatus,
} from '@/features/staff/hooks/use-staff'
import type { Staff } from '@/features/staff/interfaces'
import { isOwner, nameOf } from '@/features/staff/lib/staff'

/** What a manager can do to a person, with its confirmations and messages. */
export function useStaffActions() {
  const confirm = useConfirm()
  const me = useCurrentUser()
  const canManage = hasPermission(usePermissions(), 'users.manage')
  const iAmOwner = useMyRoles().includes('Owner')
  const setStatus = useSetStaffStatus()
  const remove = useRemoveStaff()
  const restore = useRestoreStaff()
  const logout = useForceLogout()
  const resend = useResendInvite()

  const report = (success: string, failure: string) => ({
    onSuccess: () => void toast.success(success),
    onError: (err: unknown) => void toast.error(getApiErrorMessage(err, failure)),
  })

  return {
    canManage,
    iAmOwner,
    isMe: (s: Staff) => s.id === me?.id,
    /** Owners are only changed by owners. */
    mayChange: (s: Staff) => canManage && (iAmOwner || !isOwner(s)),
    busy:
      setStatus.isPending ||
      remove.isPending ||
      restore.isPending ||
      logout.isPending ||
      resend.isPending,

    async suspend(s: Staff) {
      const ok = await confirm({
        title: `Suspend ${nameOf(s)}?`,
        description:
          'They are signed out everywhere, come off shift and cannot sign in until you activate them again.',
        tone: 'destructive',
        confirmLabel: 'Suspend',
      })
      if (!ok) return
      setStatus.mutate(
        { id: s.id, body: { status: 'disabled' } },
        report(`${nameOf(s)} is suspended`, 'Could not suspend this person'),
      )
    },
    activate: (s: Staff) =>
      setStatus.mutate(
        { id: s.id, body: { status: 'active' } },
        report(`${nameOf(s)} is active again`, 'Could not activate this person'),
      ),
    async remove(s: Staff) {
      const ok = await confirm({
        title: `Remove ${nameOf(s)}?`,
        description:
          'They lose access to this venue now. Their past orders and shifts stay on record, and you can restore them later.',
        tone: 'destructive',
        confirmLabel: 'Remove',
      })
      if (!ok) return
      remove.mutate(s.id, report(`${nameOf(s)} was removed`, 'Could not remove this person'))
    },
    restore: (s: Staff) =>
      restore.mutate(s.id, report(`${nameOf(s)} is back`, 'Could not restore this person')),
    async forceLogout(s: Staff) {
      const ok = await confirm({
        title: `Sign ${nameOf(s)} out everywhere?`,
        description: 'Every device they use has to sign in again.',
        tone: 'destructive',
        confirmLabel: 'Sign out',
      })
      if (!ok) return
      logout.mutate(
        s.id,
        report(`${nameOf(s)} was signed out everywhere`, 'Could not sign this person out'),
      )
    },
    resendInvite: (s: Staff) =>
      resend.mutate(
        s.id,
        report(`Invitation sent to ${s.email}`, 'Could not send the invitation'),
      ),
  }
}

export type StaffActions = ReturnType<typeof useStaffActions>
