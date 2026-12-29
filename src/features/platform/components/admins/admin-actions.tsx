import {
  CirclePause,
  CirclePlay,
  KeyRound,
  LockOpen,
  LogOut,
  Trash2,
} from 'lucide-react'

import { type ConfirmOptions, useConfirm } from '@/components/confirm-dialog'
import {
  ActionsMenu,
  type MenuAction,
} from '@/features/platform/components/shared/actions-menu'
import {
  useAdminAction,
  useDeleteAdmin,
  useSuspendAdmin,
} from '@/features/platform/hooks/use-console'
import type { PlatformAdminRow } from '@/features/platform/interfaces/console'
import { run } from '@/features/platform/lib/run'

export const isLocked = (admin: PlatformAdminRow): boolean =>
  !!admin.locked_until && new Date(admin.locked_until) > new Date()

/** Actions on another admin. One's own account is managed on the profile page. */
export function AdminActions({ admin }: { admin: PlatformAdminRow }) {
  const confirm = useConfirm()
  const suspend = useSuspendAdmin(admin.id)
  const act = useAdminAction(admin.id)
  const remove = useDeleteAdmin(admin.id)
  const suspended = admin.status === 'disabled'

  const ask = async (
    options: ConfirmOptions,
    action: () => Promise<unknown>,
    success: string,
    failure: string,
  ) => {
    if (await confirm(options)) await run(action(), success, failure)
  }

  const actions: MenuAction[] = [
    suspended
      ? {
          label: 'Reactivate',
          icon: CirclePlay,
          onSelect: () =>
            void run(
              suspend.mutateAsync(false),
              `${admin.name} reactivated`,
              'Could not reactivate this admin',
            ),
        }
      : {
          label: admin.status === 'invited' ? 'Send invitation again' : 'Send password link',
          icon: KeyRound,
          onSelect: () =>
            void ask(
              {
                title: `Email ${admin.name} a password link?`,
                description: `${admin.email} gets a new link. Links sent earlier stop working.`,
                confirmLabel: 'Send link',
              },
              () => act.mutateAsync('password-link'),
              `Link sent to ${admin.email}`,
              'Could not send the link',
            ),
        },
    ...(isLocked(admin)
      ? [
          {
            label: 'Unlock',
            icon: LockOpen,
            onSelect: () =>
              void run(
                act.mutateAsync('unlock'),
                `${admin.name} unlocked`,
                'Could not unlock this admin',
              ),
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
            title: `Sign ${admin.name} out everywhere?`,
            description: 'Every device stops working right away. They can sign in again.',
            confirmLabel: 'Sign out everywhere',
            tone: 'destructive',
          },
          () => act.mutateAsync('logout'),
          `${admin.name} was signed out everywhere`,
          'Could not sign this admin out',
        ),
    },
    ...(suspended
      ? []
      : [
          {
            label: 'Suspend',
            icon: CirclePause,
            destructive: true,
            onSelect: () =>
              void ask(
                {
                  title: `Suspend ${admin.name}?`,
                  description:
                    'They are signed out everywhere and cannot open the console until you reactivate them.',
                  confirmLabel: 'Suspend admin',
                  tone: 'destructive',
                },
                () => suspend.mutateAsync(true),
                `${admin.name} suspended`,
                'Could not suspend this admin',
              ),
          },
        ]),
    {
      label: 'Delete',
      icon: Trash2,
      destructive: true,
      onSelect: () =>
        void ask(
          {
            title: `Delete ${admin.name}?`,
            description:
              'They lose access to the console. What they did stays in the audits. Inviting the same email later brings the account back.',
            confirmLabel: 'Delete admin',
            tone: 'destructive',
          },
          () => remove.mutateAsync(undefined),
          `${admin.name} deleted`,
          'Could not delete this admin',
        ),
    },
  ]

  return (
    <ActionsMenu
      label={`Actions for ${admin.name}`}
      actions={actions}
      compact
      disabled={suspend.isPending || act.isPending || remove.isPending}
    />
  )
}
