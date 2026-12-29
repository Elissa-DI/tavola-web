import { toast } from 'sonner'

import { hasPermission } from '@/lib/access-control'
import { getApiErrorMessage } from '@/lib/api-error'
import { usePermissions } from '@/store/store.hooks'
import { useConfirm } from '@/components/confirm-dialog'
import { useToggleFeature } from '@/features/subscription/hooks/use-subscription'

/** Turns the whole feature on or off for the venue, always after asking. */
export function useShiftManagement() {
  const canSwitch = hasPermission(usePermissions(), 'venue.manage_modules')
  const confirm = useConfirm()
  const toggle = useToggleFeature()

  const change = async (enabled: boolean) => {
    const ok = await confirm(
      enabled
        ? {
            title: 'Turn on shift management?',
            description:
              'You can plan the week, and people on the roster go on and off shift by themselves. Any roster you made before starts working again.',
            confirmLabel: 'Turn on',
          }
        : {
            title: 'Turn off shift management?',
            description:
              'Nobody goes on or off shift by themselves any more. Anyone on shift now stays on until they use their own on shift switch. Your shifts and roster are kept for when you turn it back on.',
            tone: 'destructive',
            confirmLabel: 'Turn off',
          },
    )
    if (!ok) return
    toggle.mutate(
      { feature: 'shifts', enabled },
      {
        onSuccess: () => toast.success(`Shift management is ${enabled ? 'on' : 'off'}`),
        onError: (err) =>
          toast.error(
            getApiErrorMessage(err, `Could not turn ${enabled ? 'on' : 'off'} shift management`),
          ),
      },
    )
  }

  return { canSwitch, change, pending: toggle.isPending }
}
