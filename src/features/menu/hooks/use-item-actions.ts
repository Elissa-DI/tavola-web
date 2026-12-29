import { useCallback } from 'react'
import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
import { getApiErrorMessage } from '@/lib/api-error'
import type { MenuItem } from '../interfaces'
import { useDeleteItem, useSetItemAvailable } from './use-menu'

/** Toggle and delete, shared by the listing and the dish page. */
export function useItemActions() {
  const confirm = useConfirm()
  const { mutateAsync: remove } = useDeleteItem()
  const { mutate: setAvailable, isPending, variables } = useSetItemAvailable()

  const toggle = useCallback(
    (item: MenuItem, available: boolean) =>
      setAvailable(
        { id: item.id, available },
        {
          onSuccess: () =>
            toast.success(available ? `${item.name} is back on the menu` : `${item.name} is off the menu`),
          onError: (err) => toast.error(getApiErrorMessage(err, 'Could not change the availability')),
        },
      ),
    [setAvailable],
  )

  /** Resolves to true when the dish was deleted. */
  const deleteItem = useCallback(
    async (item: MenuItem) => {
      const ok = await confirm({
        title: `Delete ${item.name}?`,
        description:
          'It leaves the menu for good. Past orders keep it. To take it off for a while, switch its availability off instead.',
        tone: 'destructive',
        confirmLabel: 'Delete dish',
      })
      if (!ok) return false
      try {
        await remove(item.id)
        toast.success(`${item.name} deleted`)
        return true
      } catch (err) {
        toast.error(getApiErrorMessage(err, 'Could not delete the dish'))
        return false
      }
    },
    [confirm, remove],
  )

  return { toggle, deleteItem, busyId: isPending ? variables?.id : undefined }
}
