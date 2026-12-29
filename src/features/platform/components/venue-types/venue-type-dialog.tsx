import { zodResolver } from '@hookform/resolvers/zod'
import { Save, X } from 'lucide-react'
import { useForm } from 'react-hook-form'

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
import { Switch } from '@/components/ui/switch'
import { useSaveVenueType } from '@/features/platform/hooks/use-console'
import type { VenueTypeDef } from '@/features/platform/interfaces/console'
import { run } from '@/features/platform/lib/run'
import { VENUE_TYPE_ICONS } from '@/features/platform/lib/venue-types'
import {
  venueTypeSchema,
  type VenueTypeValues,
} from '@/features/platform/schemas/console.schema'
import { cn } from '@/lib/utils'

interface VenueTypeDialogProps {
  /** The type to edit, 'new' to add one, null when closed. */
  target: VenueTypeDef | 'new' | null
  /** Sort order offered for a new type. */
  nextOrder: number
  onClose: () => void
}

export function VenueTypeDialog({ target, nextOrder, onClose }: VenueTypeDialogProps) {
  return (
    <Dialog open={target !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        {target && (
          <TypeForm
            type={target === 'new' ? undefined : target}
            nextOrder={nextOrder}
            onClose={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function TypeForm({
  type,
  nextOrder,
  onClose,
}: {
  type: VenueTypeDef | undefined
  nextOrder: number
  onClose: () => void
}) {
  const save = useSaveVenueType(type?.key)
  const form = useForm<VenueTypeValues>({
    resolver: zodResolver(venueTypeSchema),
    defaultValues: {
      name: type?.name ?? '',
      icon: type?.icon ?? 'store',
      sort_order: String(type?.sort_order ?? nextOrder),
      active: type?.active ?? true,
    },
  })
  const onSubmit = form.handleSubmit(async (values) => {
    const ok = await run(
      save.mutateAsync({ ...values, sort_order: Number(values.sort_order) }),
      type ? 'Venue type saved' : `${values.name} added`,
      'Could not save the venue type',
    )
    if (ok) onClose()
  })

  return (
    <>
      <DialogHeader>
        <DialogTitle>{type ? `Edit ${type.name}` : 'New venue type'}</DialogTitle>
        <DialogDescription>
          {type
            ? 'Venues of this type show the new name and icon right away.'
            : 'It can be chosen as soon as you save it.'}
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-[1fr_7rem]">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input autoComplete="off" placeholder="Beach club" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="sort_order"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Order</FormLabel>
                  <FormControl>
                    <Input inputMode="numeric" placeholder="60" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="icon"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Icon</FormLabel>
                <div role="radiogroup" aria-label="Icon" className="flex flex-wrap gap-2">
                  {Object.entries(VENUE_TYPE_ICONS).map(([name, Icon]) => (
                    <button
                      key={name}
                      type="button"
                      role="radio"
                      aria-checked={field.value === name}
                      aria-label={name.replace(/-/g, ' ')}
                      title={name.replace(/-/g, ' ')}
                      onClick={() => field.onChange(name)}
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        field.value === name
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'bg-card hover:bg-muted',
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden />
                    </button>
                  ))}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="active"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between gap-4 space-y-0 rounded-lg border p-3">
                <div className="space-y-0.5">
                  <FormLabel>Active</FormLabel>
                  <FormDescription>
                    Turn it off to stop offering it. Venues that use it keep it.
                  </FormDescription>
                </div>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={onClose}>
              <X /> Cancel
            </Button>
            <Button type="submit" disabled={save.isPending}>
              <Save /> {save.isPending ? 'Saving…' : 'Save type'}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </>
  )
}
