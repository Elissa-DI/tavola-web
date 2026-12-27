import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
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
import { Switch } from '@/components/ui/switch'
import { getApiErrorMessage } from '@/lib/api-error'
import { useCreateStation, useUpdateStation } from '../hooks/use-stations'
import { STATION_KINDS, type Station } from '../interfaces'
import {
  stationDefaults,
  stationSchema,
  type StationFormValues,
} from '../schemas/station.schema'

const KIND_LABEL: Record<Station['kind'], string> = {
  kitchen: 'Kitchen',
  bar: 'Bar',
  other: 'Other',
}

interface StationFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  station?: Station | null
}

export function StationFormDialog({
  open,
  onOpenChange,
  station,
}: StationFormDialogProps) {
  const isEdit = !!station
  const createMut = useCreateStation()
  const updateMut = useUpdateStation()

  const form = useForm<StationFormValues>({
    resolver: zodResolver(stationSchema),
    defaultValues: stationDefaults,
  })

  useEffect(() => {
    if (!open) return
    form.reset(
      station
        ? {
            name: station.name,
            kind: station.kind,
            sort_order: station.sort_order ?? 0,
            active: station.active,
          }
        : stationDefaults,
    )
  }, [open, station, form])

  const onSubmit = async (values: StationFormValues) => {
    try {
      if (isEdit && station) {
        await updateMut.mutateAsync({ id: station.id, body: values })
        toast.success('Station updated')
      } else {
        await createMut.mutateAsync(values)
        toast.success('Station created')
      }
      onOpenChange(false)
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not save the station'))
    }
  }

  const pending = createMut.isPending || updateMut.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit station' : 'New station'}</DialogTitle>
          <DialogDescription>
            A service point that menu items route to.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Main kitchen" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="kind"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Kind</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {STATION_KINDS.map((k) => (
                        <SelectItem key={k} value={k}>
                          {KIND_LABEL[k]}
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
              name="sort_order"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sort order</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={0}
                      value={field.value}
                      onChange={(e) =>
                        field.onChange(
                          Number.isNaN(e.target.valueAsNumber)
                            ? 0
                            : e.target.valueAsNumber,
                        )
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="active"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-md border border-border p-3">
                  <div className="space-y-0.5">
                    <FormLabel>Active</FormLabel>
                    <FormDescription>Inactive stations take no tickets.</FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {isEdit ? 'Save changes' : 'Create station'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
