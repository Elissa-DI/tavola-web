import { Trash2 } from 'lucide-react'
import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'
import { useDeletePackage } from '@/features/platform/hooks/use-platform-packages'
import type { PlatformPackage } from '@/features/platform/interfaces'
import { plural } from '@/features/platform/lib/format'
import { getApiErrorMessage, statusOf } from '@/lib/api-error'

interface DeletePackageButtonProps {
  pkg: PlatformPackage
  /** Venues on the package, if the subscriptions have loaded. */
  venueCount: number | undefined
  onDeleted?: () => void
  /** Icon only, for table rows. */
  compact?: boolean
}

export function DeletePackageButton({
  pkg,
  venueCount,
  onDeleted,
  compact = false,
}: DeletePackageButtonProps) {
  const confirm = useConfirm()
  const remove = useDeletePackage()

  const submit = async () => {
    const ok = await confirm({
      title: `Delete ${pkg.name}?`,
      description: venueCount
        ? `${plural(venueCount, 'venue is', 'venues are')} still on this package, so the server will refuse until you move them to another one. Canceled subscriptions count too.`
        : 'It disappears from the catalog and can’t be assigned any more. This can’t be undone.',
      confirmLabel: venueCount ? 'Try to delete' : 'Delete package',
      tone: 'destructive',
    })
    if (!ok) return
    try {
      await remove.mutateAsync(pkg.id)
      toast.success(`${pkg.name} deleted`)
      onDeleted?.()
    } catch (err) {
      // The API's 409 text is a generic "already exists", which would mislead.
      toast.error(
        statusOf(err) === 409
          ? `${pkg.name} is still in use. Move its venues to another package first, including canceled ones.`
          : getApiErrorMessage(err, 'Could not delete the package'),
      )
    }
  }

  return compact ? (
    <Button
      size="icon"
      variant="ghost"
      aria-label={`Delete ${pkg.name}`}
      title="Delete"
      disabled={remove.isPending}
      onClick={() => void submit()}
    >
      <Trash2 className="text-destructive" />
    </Button>
  ) : (
    <Button variant="outline" disabled={remove.isPending} onClick={() => void submit()}>
      <Trash2 className="text-destructive" /> {remove.isPending ? 'Deleting…' : 'Delete'}
    </Button>
  )
}
