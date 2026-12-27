import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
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
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useCreatePackage } from '@/features/platform/hooks/use-platform-packages'
import type { PlatformPackage } from '@/features/platform/interfaces'
import { toCents } from '@/features/platform/lib/format'
import {
  newPackageDefaults,
  newPackageSchema,
  type NewPackageValues,
  NO_TEMPLATE,
} from '@/features/platform/schemas/platform.schema'
import { getApiErrorMessage, statusOf } from '@/lib/api-error'
import { PriceInput } from './price-input'
import { SwitchField } from './switch-field'

interface NewPackageDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  packages: PlatformPackage[]
}

/** The basics; features and limits are set on the package's own page next. */
export function NewPackageDialog({ open, onOpenChange, packages }: NewPackageDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New package</DialogTitle>
          <DialogDescription>
            Start with the basics. You choose its features and limits next.
          </DialogDescription>
        </DialogHeader>
        <NewPackageForm packages={packages} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

const toKey = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40)

function NewPackageForm({
  packages,
  onClose,
}: {
  packages: PlatformPackage[]
  onClose: () => void
}) {
  const navigate = useNavigate()
  const create = useCreatePackage()
  const form = useForm<NewPackageValues>({
    resolver: zodResolver(newPackageSchema),
    defaultValues: newPackageDefaults,
  })
  // Suggest a key from the name until someone types their own.
  const keyEdited = form.formState.dirtyFields.key

  const onSubmit = form.handleSubmit(async (values) => {
    const template = packages.find((p) => p.id === values.template_id)
    try {
      const pkg = await create.mutateAsync({
        key: values.key,
        name: values.name,
        description: values.description,
        monthly_cents: toCents(values.monthly_price),
        annual_cents: toCents(values.annual_price),
        active: values.active,
        is_default: false,
        tier_rank: Math.max(0, ...packages.map((p) => p.tier_rank)) + 1,
        quotas: template?.quotas ?? {},
        features: template?.features ?? [],
      })
      toast.success(`${pkg.name} created`)
      onClose()
      await navigate({ to: '/admin/packages/$packageId', params: { packageId: pkg.id } })
    } catch (err) {
      if (statusOf(err) === 409) {
        form.setError(
          'key',
          { message: 'Another package already uses this key' },
          { shouldFocus: true },
        )
        return
      }
      toast.error(getApiErrorMessage(err, 'Could not create the package'))
    }
  })

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Pro"
                    {...field}
                    onChange={(e) => {
                      field.onChange(e)
                      if (!keyEdited) form.setValue('key', toKey(e.target.value))
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="key"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Key</FormLabel>
                <FormControl>
                  <Input placeholder="pro" className="font-mono" {...field} />
                </FormControl>
                <FormDescription>Can’t be changed later.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description (optional)</FormLabel>
              <FormControl>
                <Textarea rows={2} {...field} />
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
          name="template_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Copy features and limits from</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value={NO_TEMPLATE}>Nothing, start empty</SelectItem>
                  {packages.map((pkg) => (
                    <SelectItem key={pkg.id} value={pkg.id}>
                      {pkg.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <SwitchField
          control={form.control}
          name="active"
          label="Active"
          description="Leave off until its features are set. Only active packages can be assigned."
        />
        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={create.isPending}>
            <Plus /> {create.isPending ? 'Creating…' : 'Create package'}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  )
}
