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
import { useCreateTable, useUpdateTable } from '../hooks/use-tables'
import { TABLE_KINDS, type Table, type TablePayload } from '../interfaces'
import {
  tableDefaults,
  tableSchema,
  type TableFormValues,
} from '../schemas/table.schema'

const KIND_LABEL: Record<Table['kind'], string> = {
  table: 'Table',
  room: 'Private room',
}

interface TableFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  table?: Table | null
}

export function TableFormDialog({ open, onOpenChange, table }: TableFormDialogProps) {
  const isEdit = !!table
  const createMut = useCreateTable()
  const updateMut = useUpdateTable()

  const form = useForm<TableFormValues>({
    resolver: zodResolver(tableSchema),
    defaultValues: tableDefaults,
  })

  useEffect(() => {
    if (!open) return
    form.reset(
      table
        ? {
            label: table.label,
            kind: table.kind,
            zone: table.zone ?? '',
            seats: table.seats ?? 0,
            active: table.active,
          }
        : tableDefaults,
    )
  }, [open, table, form])

  const onSubmit = async (values: TableFormValues) => {
    const payload: TablePayload = {
      label: values.label,
      kind: values.kind,
      zone: values.zone,
      seats: values.seats,
      active: values.active,
    }
    try {
      if (isEdit && table) {
        await updateMut.mutateAsync({ id: table.id, body: payload })
        toast.success('Space updated')
      } else {
        await createMut.mutateAsync(payload)
        toast.success('Space created')
      }
      onOpenChange(false)
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not save the space'))
    }
  }

  const pending = createMut.isPending || updateMut.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit space' : 'New table or room'}</DialogTitle>
          <DialogDescription>
            A bookable space. A QR public code is generated automatically.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="label"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Label</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Table 12 or Garden Suite" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="kind"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Kind</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose table or room" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {TABLE_KINDS.map((k) => (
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
                name="seats"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Seats</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        inputMode="numeric"
                        placeholder="e.g. 4"
                        {...field}
                        value={field.value ?? ''}
                        onChange={(e) =>
                          field.onChange(
                            Number.isNaN(e.target.valueAsNumber)
                              ? undefined
                              : e.target.valueAsNumber,
                          )
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="zone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Zone</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Terrace" {...field} />
                  </FormControl>
                  <FormDescription>Optional floor grouping.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="active"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between gap-4 space-y-0 rounded-md border border-border p-3">
                  <div className="space-y-0.5">
                    <FormLabel>Active</FormLabel>
                    <FormDescription>
                      Switched off, guests who scan its QR code cannot use it.
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {isEdit ? 'Save changes' : 'Create space'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
