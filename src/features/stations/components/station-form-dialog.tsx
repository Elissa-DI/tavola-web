import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Check } from 'lucide-react'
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
import {
  useCreateStation,
  useSetStationStaff,
  useStationStaffOptions,
  useUpdateStation,
} from '../hooks/use-stations'
import { STATION_KINDS, type Station } from '../interfaces'
import {
  stationDefaults,
  stationSchema,
  type StationFormValues,
} from '../schemas/station.schema'
import { StaffPicker } from './staff-picker'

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
  const staffMut = useSetStationStaff()
  const staffOptions = useStationStaffOptions(open).data
  const [staff, setStaff] = useState<string[]>([])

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
    setStaff((station?.staff ?? []).map((p) => p.id))
  }, [open, station, form])

  /** False when the station was saved but its people were not. */
  const saveStaff = async (id: string) => {
    if (!staffOptions) return true
    // Someone who changed roles since can no longer be assigned.
    const userIds = staff.filter((uid) => staffOptions.some((p) => p.id === uid))
    const before = (station?.staff ?? []).map((p) => p.id)
    if (userIds.length === before.length && userIds.every((uid) => before.includes(uid))) return true
    try {
      await staffMut.mutateAsync({ id, userIds })
      return true
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'The station was saved, but not who works there'))
      return false
    }
  }

  const onSubmit = async (values: StationFormValues) => {
    try {
      const saved = station
        ? await updateMut.mutateAsync({ id: station.id, body: values })
        : await createMut.mutateAsync(values)
      if (await saveStaff(saved.id)) {
        toast.success(isEdit ? 'Station updated' : 'Station created')
      }
      onOpenChange(false)
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not save the station'))
    }
  }

  const pending = createMut.isPending || updateMut.isPending || staffMut.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit station' : 'New station'}</DialogTitle>
          <DialogDescription>
            A place that prepares orders, such as the kitchen or the bar.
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
                        <SelectValue placeholder="Kitchen, bar or other" />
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
                      placeholder="0"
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
                  <FormDescription>Lower numbers come first on the station board.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <StaffPicker kind={form.watch('kind')} value={staff} onChange={setStaff} />
            <FormField
              control={form.control}
              name="active"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-md border border-border p-3">
                  <div className="space-y-0.5">
                    <FormLabel>Active</FormLabel>
                    <FormDescription>Orders are not sent to an inactive station.</FormDescription>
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
                <Check /> {isEdit ? 'Save changes' : 'Create station'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
