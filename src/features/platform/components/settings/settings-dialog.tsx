import { zodResolver } from '@hookform/resolvers/zod'
import { Save } from 'lucide-react'
import { useEffect } from 'react'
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
import { Textarea } from '@/components/ui/textarea'
import { useUpdateSettings } from '@/features/platform/hooks/use-console'
import type { SettingsView } from '@/features/platform/interfaces/console'
import { run } from '@/features/platform/lib/run'
import { settingsSchema, type SettingsValues } from '@/features/platform/schemas/console.schema'
import { toBody, toForm } from './settings-form'

export interface SettingsField {
  name: keyof SettingsValues
  label: string
  description?: string
  placeholder?: string
  type?: 'email' | 'url'
  numeric?: boolean
  /** Turns the field into a text area with a counter. */
  max?: number
}

export interface SettingsGroup {
  title: string
  description: string
  fields: SettingsField[]
}

/** Edits one group of settings. The other groups are sent back unchanged. */
export function SettingsDialog({
  view,
  group,
  open,
  onOpenChange,
}: {
  view: SettingsView
  group: SettingsGroup
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const update = useUpdateSettings()
  const form = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: toForm(view),
  })

  useEffect(() => {
    if (open) form.reset(toForm(view))
    // A refresh in the background must not wipe what is being typed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const submit = form.handleSubmit(async (values) => {
    const ok = await run(
      update.mutateAsync(toBody(values)),
      `${group.title} saved`,
      'Could not save the settings',
    )
    if (ok) onOpenChange(false)
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{group.title}</DialogTitle>
          <DialogDescription>{group.description}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={submit} className="space-y-4" noValidate>
            {group.fields.map((f) => {
              const fallback = view.defaults[f.name]
              const placeholder = fallback ? String(fallback) : f.placeholder
              return (
                <FormField
                  key={f.name}
                  control={form.control}
                  name={f.name}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{f.label}</FormLabel>
                      <FormControl>
                        {f.max ? (
                          <Textarea rows={4} placeholder={f.placeholder} {...field} />
                        ) : (
                          <Input
                            autoComplete="off"
                            type={f.type ?? 'text'}
                            inputMode={f.numeric ? 'numeric' : undefined}
                            placeholder={placeholder}
                            {...field}
                          />
                        )}
                      </FormControl>
                      {(f.description || f.max) && (
                        <FormDescription className="flex justify-between gap-4">
                          <span>{f.description}</span>
                          {f.max && (
                            <span className="tabular-nums">
                              {field.value.length} / {f.max}
                            </span>
                          )}
                        </FormDescription>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )
            })}
            <DialogFooter className="gap-2 sm:gap-0">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!form.formState.isDirty || update.isPending}>
                <Save /> {update.isPending ? 'Saving…' : 'Save'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
