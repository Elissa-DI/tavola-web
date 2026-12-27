import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRightLeft, Boxes } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import {
  EmptyState,
  ErrorState,
} from '@/features/platform/components/shared/screen-state'
import {
  useMovePackageFeature,
  usePackages,
} from '@/features/platform/hooks/use-platform-packages'
import type { FeatureDef, PlatformPackage } from '@/features/platform/interfaces'
import { plural } from '@/features/platform/lib/format'
import {
  moveFeatureSchema,
  type MoveFeatureValues,
} from '@/features/platform/schemas/platform.schema'
import { getApiErrorMessage } from '@/lib/api-error'

interface MoveFeatureDialogProps {
  pkg: PlatformPackage
  /** The feature being moved; null keeps the dialog closed. */
  feature: FeatureDef | null
  venueCount: number | undefined
  onClose: () => void
}

export function MoveFeatureDialog({
  pkg,
  feature,
  venueCount,
  onClose,
}: MoveFeatureDialogProps) {
  return (
    <Dialog open={!!feature} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Move {feature?.name} to another package</DialogTitle>
          <DialogDescription>
            Removes it from {pkg.name} and adds it to the package you choose, in one step.
            {venueCount
              ? ` ${plural(venueCount, 'venue')} on ${pkg.name} will lose it right away unless it was granted individually.`
              : ''}
          </DialogDescription>
        </DialogHeader>
        {feature && <MoveForm pkg={pkg} feature={feature} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  )
}

function MoveForm({
  pkg,
  feature,
  onClose,
}: {
  pkg: PlatformPackage
  feature: FeatureDef
  onClose: () => void
}) {
  const packagesQuery = usePackages()
  const move = useMovePackageFeature(pkg.id)
  const form = useForm<MoveFeatureValues>({
    resolver: zodResolver(moveFeatureSchema),
    defaultValues: { to_package_id: '' },
  })
  const targets = packagesQuery.data?.filter((p) => p.id !== pkg.id)
  const target = targets?.find((p) => p.id === form.watch('to_package_id'))

  if (!targets) {
    return packagesQuery.isError ? (
      <ErrorState
        title="Could not load packages"
        error={packagesQuery.error}
        onRetry={() => void packagesQuery.refetch()}
      />
    ) : (
      <Skeleton className="h-9 w-full" />
    )
  }
  if (targets.length === 0) {
    return (
      <EmptyState
        icon={Boxes}
        title="There is no other package"
        description="Create a second package to move features between them."
      />
    )
  }

  const onSubmit = form.handleSubmit(async ({ to_package_id }) => {
    try {
      await move.mutateAsync({ feature: feature.key, toPackageId: to_package_id })
      toast.success(`${feature.name} moved to ${target?.name}`)
      onClose()
    } catch (err) {
      toast.error(getApiErrorMessage(err, `Could not move ${feature.name}`))
    }
  })

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-4">
        <FormField
          control={form.control}
          name="to_package_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Move to</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a package" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {targets.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {target?.features.includes(feature.key) && (
                <FormDescription>
                  {target.name} already includes it, so this only removes it from{' '}
                  {pkg.name}.
                </FormDescription>
              )}
              <FormMessage />
            </FormItem>
          )}
        />
        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={move.isPending}>
            <ArrowRightLeft /> {move.isPending ? 'Moving…' : 'Move feature'}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  )
}
