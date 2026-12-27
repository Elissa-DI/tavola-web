import { zodResolver } from '@hookform/resolvers/zod'
import { type LucideIcon, Minus, PackageCheck, Plus } from 'lucide-react'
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
  useFeatureCatalog,
  usePackages,
} from '@/features/platform/hooks/use-platform-packages'
import { useAssignPackage } from '@/features/platform/hooks/use-platform-subscriptions'
import {
  BILLING_CYCLES,
  type FeatureDef,
  type PlatformPackage,
  type PlatformSubscription,
  type PlatformVenue,
} from '@/features/platform/interfaces'
import { featuresWithOverrides } from '@/features/platform/lib/features'
import { formatMoney } from '@/features/platform/lib/format'
import { BILLING_CYCLE_LABEL } from '@/features/platform/lib/meta'
import {
  assignPackageSchema,
  type AssignPackageValues,
} from '@/features/platform/schemas/platform.schema'
import { getApiErrorMessage } from '@/lib/api-error'

interface AssignPackageDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  venue: PlatformVenue
  subscription: PlatformSubscription | null
}

export function AssignPackageDialog({
  open,
  onOpenChange,
  venue,
  subscription,
}: AssignPackageDialogProps) {
  const packagesQuery = usePackages()
  const packages = packagesQuery.data

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {subscription ? 'Change package' : 'Assign a package'} for {venue.name}
          </DialogTitle>
          <DialogDescription>
            Takes effect right away. The subscription becomes active and a new billing
            period starts today.
          </DialogDescription>
        </DialogHeader>
        {packages ? (
          <AssignForm
            venue={venue}
            subscription={subscription}
            packages={packages}
            onClose={() => onOpenChange(false)}
          />
        ) : packagesQuery.isError ? (
          <ErrorState
            title="Could not load packages"
            error={packagesQuery.error}
            onRetry={() => void packagesQuery.refetch()}
          />
        ) : (
          <div className="space-y-3" role="status" aria-label="Loading packages">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

function AssignForm({
  venue,
  subscription,
  packages,
  onClose,
}: {
  venue: PlatformVenue
  subscription: PlatformSubscription | null
  packages: PlatformPackage[]
  onClose: () => void
}) {
  const assign = useAssignPackage(venue.id)
  const current = packages.find((p) => p.id === subscription?.package_id)
  // The API refuses to assign an inactive package.
  const assignable = packages.filter((p) => p.active)
  const suggested =
    assignable.find((p) => p.id === current?.id) ??
    assignable.find((p) => p.is_default && !subscription)

  const form = useForm<AssignPackageValues>({
    resolver: zodResolver(assignPackageSchema),
    defaultValues: {
      package_key: suggested?.key ?? '',
      billing_cycle: subscription?.billing_cycle ?? 'monthly',
    },
  })
  const { package_key: key, billing_cycle: cycle } = form.watch()
  const selected = assignable.find((p) => p.key === key)

  if (assignable.length === 0) {
    return (
      <EmptyState
        icon={PackageCheck}
        title="No active packages"
        description="Activate a package in the catalog before assigning one."
      />
    )
  }

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await assign.mutateAsync(values)
      toast.success(`${venue.name} is now on ${selected?.name ?? values.package_key}`)
      onClose()
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not assign the package'))
    }
  })

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-4">
        <FormField
          control={form.control}
          name="package_key"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Package</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a package" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {assignable.map((pkg) => (
                    <SelectItem key={pkg.id} value={pkg.key}>
                      {pkg.name} (
                      {cycle === 'annual'
                        ? `${formatMoney(pkg.annual_cents)} a year`
                        : `${formatMoney(pkg.monthly_cents)} a month`}
                      )
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="billing_cycle"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Billing cycle</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {BILLING_CYCLES.map((value) => (
                    <SelectItem key={value} value={value}>
                      {BILLING_CYCLE_LABEL[value]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {selected && (
          <FeatureChanges
            before={featuresWithOverrides(current, subscription)}
            after={featuresWithOverrides(selected, subscription)}
          />
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={assign.isPending}>
            <PackageCheck />
            {assign.isPending
              ? 'Saving…'
              : subscription
                ? 'Change package'
                : 'Assign package'}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  )
}

/** What the venue gains and loses, with its own overrides already applied. */
function FeatureChanges({ before, after }: { before: Set<string>; after: Set<string> }) {
  const { data: catalog = [] } = useFeatureCatalog()
  const gained = catalog.filter((f) => after.has(f.key) && !before.has(f.key))
  const lost = catalog.filter((f) => before.has(f.key) && !after.has(f.key))

  return (
    <div className="space-y-2 rounded-lg border p-3 text-sm" aria-live="polite">
      {gained.length === 0 && lost.length === 0 && (
        <p className="text-muted-foreground">The included features stay the same.</p>
      )}
      <ChangeList icon={Plus} label="Adds" features={gained} />
      <ChangeList icon={Minus} label="Removes" features={lost} />
      <p className="text-xs text-muted-foreground">
        Features granted to or revoked from this venue stay that way.
      </p>
    </div>
  )
}

function ChangeList({
  icon: Icon,
  label,
  features,
}: {
  icon: LucideIcon
  label: string
  features: FeatureDef[]
}) {
  if (features.length === 0) return null
  return (
    <p className="flex items-start gap-2">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
      <span>
        <span className="font-medium">{label}:</span>{' '}
        {features.map((f) => f.name).join(', ')}
      </span>
    </p>
  )
}
