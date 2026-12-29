import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check, Moon, Save } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { getApiErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/utils'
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
import { DayPicker } from '@/features/shifts/components/day-picker'
import { useSaveTemplate } from '@/features/shifts/hooks/use-shifts'
import { SHIFT_COLORS, type ShiftTemplate } from '@/features/shifts/interfaces'
import { COLOR_CLASS, duration, lengthOf, toClock, toMinutes, WEEKDAYS } from '@/features/shifts/lib/time'
import { templateSchema, type TemplateValues } from '@/features/shifts/schemas/shift.schema'

const WEEKDAY_OPTIONS = WEEKDAYS.map((name, i) => ({
  value: i + 1,
  top: name.slice(0, 3),
  title: name,
}))

const valuesOf = (t: ShiftTemplate | null): TemplateValues => ({
  name: t?.name ?? '',
  start: t ? toClock(t.start_minute) : '08:00',
  end: t ? toClock(t.end_minute) : '16:00',
  color: t?.color ?? 'emerald',
  days: t?.days ?? [1, 2, 3, 4, 5, 6, 7],
  break_minutes: String(t?.break_minutes || ''),
  min_staff: String(t?.min_staff || ''),
  takes_orders: t?.takes_orders ?? true,
})

export function TemplateDialog({
  open,
  onOpenChange,
  template,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  template: ShiftTemplate | null
}) {
  const save = useSaveTemplate()
  const form = useForm<TemplateValues>({
    resolver: zodResolver(templateSchema),
    defaultValues: valuesOf(null),
  })
  const { reset } = form
  useEffect(() => {
    if (open) reset(valuesOf(template))
  }, [open, template, reset])

  const [start, end] = form.watch(['start', 'end'])
  const length = start && end && start !== end ? lengthOf(toMinutes(start), toMinutes(end)) : 0

  const onSubmit = (v: TemplateValues) =>
    save.mutate(
      {
        id: template?.id,
        body: {
          name: v.name,
          start_minute: toMinutes(v.start),
          end_minute: toMinutes(v.end),
          color: v.color,
          days: v.days,
          break_minutes: Number(v.break_minutes),
          min_staff: Number(v.min_staff),
          takes_orders: v.takes_orders,
        },
      },
      {
        onSuccess: () => {
          toast.success(template ? 'Shift updated' : 'Shift created')
          onOpenChange(false)
        },
        onError: (err) => toast.error(getApiErrorMessage(err, 'Could not save this shift')),
      },
    )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{template ? `Edit ${template.name}` : 'New shift'}</DialogTitle>
          <DialogDescription>
            {template
              ? 'New times apply to everyone on this shift from now on.'
              : 'Set the hours once, then put people on it.'}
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
                    <Input placeholder="e.g. Morning" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              {(['start', 'end'] as const).map((name) => (
                <FormField
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{name === 'start' ? 'Starts' : 'Ends'}</FormLabel>
                      <FormControl>
                        <Input type="time" placeholder={name === 'start' ? '08:00' : '16:00'} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
            </div>
            {length > 0 && (
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                {end < start && <Moon className="h-3.5 w-3.5" />}
                {duration(length)}
                {end < start && ', ends the next morning'}
              </p>
            )}
            <FormField
              control={form.control}
              name="days"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Days it runs</FormLabel>
                  <DayPicker
                    label="Days it runs"
                    options={WEEKDAY_OPTIONS}
                    value={field.value}
                    onChange={field.onChange}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="min_staff"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>People needed (optional)</FormLabel>
                    <FormControl>
                      <Input inputMode="numeric" placeholder="e.g. 3" {...field} />
                    </FormControl>
                    <FormDescription>The roster warns you when fewer are on it.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="break_minutes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Break in minutes (optional)</FormLabel>
                    <FormControl>
                      <Input inputMode="numeric" placeholder="e.g. 30" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="color"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Colour</FormLabel>
                  <div role="radiogroup" aria-label="Colour" className="flex flex-wrap gap-2">
                    {SHIFT_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        role="radio"
                        aria-checked={field.value === color}
                        aria-label={color}
                        title={color}
                        onClick={() => field.onChange(color)}
                        className={cn(
                          'flex h-9 w-9 items-center justify-center rounded-full text-white transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transform-none',
                          COLOR_CLASS[color].dot,
                        )}
                      >
                        {field.value === color && <Check className="h-4 w-4" />}
                      </button>
                    ))}
                  </div>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="takes_orders"
              render={({ field }) => (
                <FormItem className="flex items-start justify-between gap-4 rounded-lg border p-3">
                  <div className="space-y-0.5">
                    <FormLabel>Switch waiters on and off</FormLabel>
                    <FormDescription>
                      People who take orders start receiving them when this shift begins and stop when
                      it ends.
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
            <DialogFooter className="gap-2 sm:gap-0">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={save.isPending}>
                <Save className="h-4 w-4" />
                {save.isPending ? 'Saving…' : template ? 'Save changes' : 'Create shift'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
