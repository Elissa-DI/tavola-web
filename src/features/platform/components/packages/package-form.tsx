import { zodResolver } from '@hookform/resolvers/zod'
import { Info, Save, Undo2 } from 'lucide-react'
import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  usePackages,
  useUpdatePackage,
} from '@/features/platform/hooks/use-platform-packages'
import type { PlatformPackage } from '@/features/platform/interfaces'
import { centsToAmount, toCents } from '@/features/platform/lib/format'
import { KNOWN_QUOTAS, quotaLabel } from '@/features/platform/lib/meta'
import {
  type PackageFormValues,
  packageSchema,
} from '@/features/platform/schemas/platform.schema'
import { getApiErrorMessage } from '@/lib/api-error'
import { PriceInput } from './price-input'
import { SwitchField } from './switch-field'

function toFormValues(pkg: PlatformPackage): PackageFormValues {
  const quotaKeys = [...new Set([...KNOWN_QUOTAS, ...Object.keys(pkg.quotas)])]
  return {
    name: pkg.name,
    description: pkg.description,
    monthly_price: centsToAmount(pkg.monthly_cents),
    annual_price: centsToAmount(pkg.annual_cents),
    tier_rank: String(pkg.tier_rank),
    active: pkg.active,
    is_default: pkg.is_default,
    quotas: quotaKeys.map((key) => {
      const limit = pkg.quotas[key]
      return { key, limit: limit === undefined || limit < 0 ? '' : String(limit) }
    }),
  }
}

/** Everything about a package except its features, which save on their own. */
export function PackageForm({ pkg }: { pkg: PlatformPackage }) {
  const update = useUpdatePackage(pkg.id)
  const { data: packages } = usePackages()

  const values = useMemo(() => toFormValues(pkg), [pkg])
  const form = useForm<PackageFormValues>({
    resolver: zodResolver(packageSchema),
    values,
    // A feature toggle refetches the package; don't discard edits in progress.
    resetOptions: { keepDirtyValues: true },
  })
  const { isDirty } = form.formState
  // resetOptions also apply to explicit resets, which must drop the edits.
  const resetTo = (next: PackageFormValues) =>
    form.reset(next, { keepDirtyValues: false })

  const isDefault = form.watch('is_default')
  const otherDefault = packages?.find((p) => p.is_default && p.id !== pkg.id)

  const onSubmit = form.handleSubmit(async (next) => {
    const quotas: Record<string, number> = {}
    for (const { key, limit } of next.quotas) if (limit !== '') quotas[key] = Number(limit)
    try {
      const saved = await update.mutateAsync({
        name: next.name,
        description: next.description,
        monthly_cents: toCents(next.monthly_price),
        annual_cents: toCents(next.annual_price),
        tier_rank: Number(next.tier_rank),
        active: next.active,
        is_default: next.is_default,
        quotas,
      })
      resetTo(toFormValues(saved))
      toast.success('Package saved')
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not save the package'))
    }
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Details</CardTitle>
        <CardDescription>
          Key: <code className="font-mono">{pkg.key}</code>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={onSubmit} className="space-y-5" noValidate>
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea rows={3} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="monthly_price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Monthly price</FormLabel>
                    <FormControl>
                      <PriceInput {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="annual_price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Annual price</FormLabel>
                    <FormControl>
                      <PriceInput {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="tier_rank"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Position</FormLabel>
                  <FormControl>
                    <Input type="number" min={0} step={1} {...field} />
                  </FormControl>
                  <FormDescription>
                    Orders the packages; the lowest number comes first.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <fieldset className="space-y-3">
              <legend className="text-sm font-medium">Limits</legend>
              <p className="text-[0.8rem] text-muted-foreground">
                Leave blank for unlimited. The server records these but doesn’t enforce
                them yet.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                {values.quotas.map(({ key }, index) => (
                  <FormField
                    key={key}
                    control={form.control}
                    name={`quotas.${index}.limit`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{quotaLabel(key)}</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={0}
                            step={1}
                            placeholder="Unlimited"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}
              </div>
            </fieldset>

            <div className="space-y-3">
              <SwitchField
                control={form.control}
                name="active"
                label="Active"
                description="Can be assigned to venues. Turning it off keeps the venues already on it."
              />
              <SwitchField
                control={form.control}
                name="is_default"
                label="Default"
                description="Preselected when you assign a venue its first package. New venues don’t get it automatically."
              />
              {isDefault && otherDefault && (
                <p className="flex items-start gap-2 rounded-md bg-amber-500/10 px-3 py-2.5 text-sm">
                  <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400"
                    aria-hidden
                  />
                  {otherDefault.name} is marked as default too. Turn it off there so only
                  one is.
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={!isDirty || update.isPending}>
                <Save /> {update.isPending ? 'Saving…' : 'Save changes'}
              </Button>
              {isDirty && (
                <Button type="button" variant="ghost" onClick={() => resetTo(values)}>
                  <Undo2 /> Discard
                </Button>
              )}
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
