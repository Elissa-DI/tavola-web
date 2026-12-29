import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Save } from 'lucide-react'
import { toast } from 'sonner'

import { getApiErrorMessage } from '@/lib/api-error'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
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
import { Skeleton } from '@/components/ui/skeleton'

import {
  useLoyaltySettings,
  useSaveLoyaltySettings,
} from '@/features/loyalty/hooks/use-loyalty'
import {
  settingsSchema,
  type SettingsValues,
} from '@/features/loyalty/schemas/loyalty.schema'
import { centsToInput, toCents } from '@/features/loyalty/format'

const NUMERIC_FIELDS: { name: keyof SettingsValues; label: string; hint: string; placeholder: string }[] = [
  { name: 'regular_visits', label: 'Regular visits', hint: 'Visits to count as a regular', placeholder: 'e.g. 5' },
  { name: 'at_risk_days', label: 'At-risk days', hint: 'Inactivity before "at risk"', placeholder: 'e.g. 30' },
  { name: 'churn_days', label: 'Churn days', hint: 'Inactivity before "churned"', placeholder: 'e.g. 90' },
  { name: 'winback_days', label: 'Win-back days', hint: 'Inactivity that triggers a nudge', placeholder: 'e.g. 45' },
  { name: 'birthday_window', label: 'Birthday window', hint: 'Days around a birthday', placeholder: 'e.g. 7' },
]

export function LoyaltySettingsForm({ canManage }: { canManage: boolean }) {
  const { data, isLoading } = useLoyaltySettings()
  const save = useSaveLoyaltySettings()

  const form = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      regular_visits: '',
      vip_spend: '',
      at_risk_days: '',
      churn_days: '',
      winback_days: '',
      birthday_window: '',
      welcome_enabled: true,
    },
  })

  useEffect(() => {
    if (!data) return
    form.reset({
      regular_visits: String(data.regular_visits ?? ''),
      vip_spend: centsToInput(data.vip_spend_cents ?? 0),
      at_risk_days: String(data.at_risk_days ?? ''),
      churn_days: String(data.churn_days ?? ''),
      winback_days: String(data.winback_days ?? ''),
      birthday_window: String(data.birthday_window ?? ''),
      welcome_enabled: data.welcome_enabled ?? true,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  const onSubmit = (v: SettingsValues) => {
    save.mutate(
      {
        regular_visits: Number(v.regular_visits || 0),
        vip_spend_cents: toCents(v.vip_spend),
        at_risk_days: Number(v.at_risk_days || 0),
        churn_days: Number(v.churn_days || 0),
        winback_days: Number(v.winback_days || 0),
        birthday_window: Number(v.birthday_window || 0),
        welcome_enabled: v.welcome_enabled,
      },
      {
        onSuccess: () => toast.success('Settings saved'),
        onError: (err) => toast.error(getApiErrorMessage(err, 'Could not save settings')),
      },
    )
  }

  if (isLoading) {
    return <Skeleton className="h-96 w-full" />
  }

  return (
    <Card>
      <CardContent className="p-5">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {NUMERIC_FIELDS.map((f) => (
                <FormField
                  key={f.name}
                  control={form.control}
                  name={f.name}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{f.label}</FormLabel>
                      <FormControl>
                        <Input
                          inputMode="numeric"
                          placeholder={f.placeholder}
                          disabled={!canManage}
                          {...field}
                          value={String(field.value ?? '')}
                        />
                      </FormControl>
                      <FormDescription>{f.hint}</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
              <FormField
                control={form.control}
                name="vip_spend"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>VIP spend</FormLabel>
                    <FormControl>
                      <Input
                        inputMode="decimal"
                        placeholder="e.g. 500.00"
                        disabled={!canManage}
                        {...field}
                        value={String(field.value ?? '')}
                      />
                    </FormControl>
                    <FormDescription>Lifetime spend for VIP</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="welcome_enabled"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-md border border-border p-3">
                  <div>
                    <FormLabel>Welcome treat</FormLabel>
                    <FormDescription>Send a welcome reward when a guest opts in.</FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      disabled={!canManage}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            {canManage && (
              <div className="flex justify-end">
                <Button type="submit" disabled={save.isPending}>
                  <Save className="h-4 w-4" />
                  {save.isPending ? 'Saving…' : 'Save settings'}
                </Button>
              </div>
            )}
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
