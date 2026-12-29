import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
import { hasPermission } from '@/lib/access-control'
import { getApiErrorMessage } from '@/lib/api-error'
import { usePermissions } from '@/store/store.hooks'
import type { FeatureKey } from '../interfaces'
import { useToggleFeature } from './use-subscription'

interface FeatureSwitch {
  feature: FeatureKey
  /** As it reads in a sentence: "Turn on shift management?" */
  name: string
  /** What each choice means, shown before it happens. */
  on: string
  off: string
}

/** Turns a whole feature on or off for the venue, always after asking. */
export function useFeatureSwitch({ feature, name, on, off }: FeatureSwitch) {
  const canSwitch = hasPermission(usePermissions(), 'venue.manage_modules')
  const confirm = useConfirm()
  const toggle = useToggleFeature()

  const change = async (enabled: boolean) => {
    const word = enabled ? 'on' : 'off'
    const ok = await confirm({
      title: `Turn ${word} ${name}?`,
      description: enabled ? on : off,
      tone: enabled ? undefined : 'destructive',
      confirmLabel: `Turn ${word}`,
    })
    if (!ok) return
    toggle.mutate(
      { feature, enabled },
      {
        onSuccess: () =>
          toast.success(`${name[0].toUpperCase()}${name.slice(1)} is ${word}`),
        onError: (err) => toast.error(getApiErrorMessage(err, `Could not turn ${word} ${name}`)),
      },
    )
  }

  return { canSwitch, change, pending: toggle.isPending }
}
