import {
  CirclePause,
  CirclePlay,
  KeyRound,
  Lock,
  LockOpen,
  LogOut,
  Pencil,
  RotateCcw,
  ShieldOff,
  Trash2,
} from 'lucide-react'
import { useState } from 'react'

import { type ConfirmOptions, useConfirm } from '@/components/confirm-dialog'
import {
  ActionsMenu,
  type MenuAction,
} from '@/features/platform/components/shared/actions-menu'
import {
  useDeleteUser,
  useSuspendUser,
  useUserAction,
} from '@/features/platform/hooks/use-console'
import type { PlatformUser } from '@/features/platform/interfaces/console'
import { run } from '@/features/platform/lib/run'
import { userName, userState } from '@/features/platform/lib/users'
import { LockUserDialog } from './lock-user-dialog'
import { RenameUserDialog } from './rename-user-dialog'

/** The actions that fit the user's state, for a table row or the user's page. */
export function UserActions({ user, compact }: { user: PlatformUser; compact?: boolean }) {
  const confirm = useConfirm()
  const suspend = useSuspendUser(user.id)
  const act = useUserAction(user.id)
  const remove = useDeleteUser(user.id)
  const [dialog, setDialog] = useState<'rename' | 'lock' | null>(null)

  const name = userName(user)
  const state = userState(user)

  /** Ask first, then run and report. */
  const ask =
    (options: ConfirmOptions, action: () => Promise<unknown>, success: string, failure: string) =>
    async () => {
      if (await confirm(options)) await run(action(), success, failure)
    }

  const restore = ask(
    {
      title: `Restore ${name}?`,
      description: `They can sign in to ${user.venue_name} again with the roles they had.`,
      confirmLabel: 'Restore user',
    },
    () => act.mutateAsync('restore'),
    `${name} restored`,
    'Could not restore this user',
  )

  const actions: MenuAction[] =
    state === 'deleted'
      ? [{ label: 'Restore', icon: RotateCcw, onSelect: () => void restore() }]
      : [
          { label: 'Edit name', icon: Pencil, onSelect: () => setDialog('rename') },
          ...(user.status === 'disabled'
            ? [
                {
                  label: 'Reactivate',
                  icon: CirclePlay,
                  onSelect: () =>
                    void run(
                      suspend.mutateAsync(false),
                      `${name} reactivated`,
                      'Could not reactivate this user',
                    ),
                },
              ]
            : [
                {
                  label: 'Send password link',
                  icon: KeyRound,
                  onSelect: () =>
                    void ask(
                      {
                        title: `Email ${name} a password link?`,
                        description: `${user.email} gets a link to choose a new password. The current password keeps working until then.`,
                        confirmLabel: 'Send link',
                      },
                      () => act.mutateAsync('password-link'),
                      `Link sent to ${user.email}`,
                      'Could not send the link',
                    )(),
                },
              ]),
          ...(user.locked_until
            ? [
                {
                  label: 'Unlock',
                  icon: LockOpen,
                  onSelect: () =>
                    void run(
                      act.mutateAsync('unlock'),
                      `${name} unlocked`,
                      'Could not unlock this user',
                    ),
                },
              ]
            : []),
          ...(user.mfa_enabled
            ? [
                {
                  label: 'Reset two-step sign-in',
                  icon: ShieldOff,
                  destructive: true,
                  onSelect: () =>
                    void ask(
                      {
                        title: `Reset two-step sign-in for ${name}?`,
                        description:
                          'Use this when they lost their phone and recovery codes. Their password alone is enough to sign in until they set it up again.',
                        confirmLabel: 'Reset two-step sign-in',
                        tone: 'destructive',
                      },
                      () => act.mutateAsync('reset-mfa'),
                      'Two-step sign-in reset',
                      'Could not reset two-step sign-in',
                    )(),
                },
              ]
            : []),
          {
            label: 'Force sign-out',
            icon: LogOut,
            destructive: true,
            onSelect: () =>
              void ask(
                {
                  title: `Sign ${name} out everywhere?`,
                  description: 'Every device stops working right away. They can sign in again.',
                  confirmLabel: 'Sign out everywhere',
                  tone: 'destructive',
                },
                () => act.mutateAsync('logout'),
                `${name} was signed out everywhere`,
                'Could not sign this user out',
              )(),
          },
          {
            label: user.locked_until ? 'Change lock' : 'Lock',
            icon: Lock,
            destructive: true,
            onSelect: () => setDialog('lock'),
          },
          ...(user.status === 'disabled'
            ? []
            : [
                {
                  label: 'Suspend',
                  icon: CirclePause,
                  destructive: true,
                  onSelect: () =>
                    void ask(
                      {
                        title: `Suspend ${name}?`,
                        description:
                          'They are signed out everywhere and cannot sign in until you reactivate them.',
                        confirmLabel: 'Suspend user',
                        tone: 'destructive',
                      },
                      () => suspend.mutateAsync(true),
                      `${name} suspended`,
                      'Could not suspend this user',
                    )(),
                },
              ]),
          {
            label: 'Delete',
            icon: Trash2,
            destructive: true,
            onSelect: () =>
              void ask(
                {
                  title: `Delete ${name}?`,
                  description:
                    'They are signed out everywhere and lose access. Their past orders and records stay, and you can restore the account later.',
                  confirmLabel: 'Delete user',
                  tone: 'destructive',
                },
                () => remove.mutateAsync(undefined),
                `${name} deleted`,
                'Could not delete this user',
              )(),
          },
        ]

  return (
    <>
      <ActionsMenu
        label={`Actions for ${name}`}
        actions={actions}
        compact={compact}
        disabled={suspend.isPending || act.isPending || remove.isPending}
      />
      <RenameUserDialog
        user={user}
        open={dialog === 'rename'}
        onOpenChange={(open) => setDialog(open ? 'rename' : null)}
      />
      <LockUserDialog
        user={user}
        open={dialog === 'lock'}
        onOpenChange={(open) => setDialog(open ? 'lock' : null)}
      />
    </>
  )
}
