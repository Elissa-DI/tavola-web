import { Check, HandCoins, Lock, type LucideIcon, Utensils, Wallet } from 'lucide-react'
import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { hasPermission } from '@/lib/access-control'
import { getApiErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import { usePermissions } from '@/store/store.hooks'
import { useSetPayTiming, useVenueSettings } from '../hooks/use-venue-settings'
import type { PayTiming } from '../interfaces'

const RULES: {
  value: PayTiming
  title: string
  text: string
  suits: string
  icon: LucideIcon
  confirm: string
}[] = [
  {
    value: 'first',
    title: 'Pay first',
    text: 'The kitchen and bar get an order as soon as it is paid.',
    suits: 'Counters and takeaway',
    icon: Wallet,
    confirm:
      'New orders wait until they are paid. Cashiers are told when one is waiting, or managers if you have no cashier.',
  },
  {
    value: 'after',
    title: 'Pay at the end',
    text: 'Orders are prepared right away. Guests pay when they are done.',
    suits: 'Bars and table service',
    icon: Utensils,
    confirm: 'New orders go straight to the kitchen and bar, and guests pay when they are done.',
  },
  {
    value: 'any',
    title: 'Guest decides',
    text: 'Guests pay before, during or after. Staff ask with each order.',
    suits: 'A mix of guests',
    icon: HandCoins,
    confirm:
      'Staff choose with each order whether it is paid first. Orders guests place on their phone are prepared right away, and they pay whenever they like.',
  },
]

/** The owner's rule for when guests pay. Everyone else can read it. */
export function PayTimingCard() {
  const canChange = hasPermission(usePermissions(), 'venue.payment_timing')
  const settings = useVenueSettings()
  const save = useSetPayTiming()
  const confirm = useConfirm()
  const current = settings.data?.pay_timing

  const choose = async (rule: (typeof RULES)[number]) => {
    if (rule.value === current) return
    const ok = await confirm({
      title: `Change to "${rule.title}"?`,
      description: `${rule.confirm} Orders already placed stay as they are.`,
      confirmLabel: 'Change it',
    })
    if (!ok) return
    save.mutate(rule.value, {
      onSuccess: () => toast.success(`Saved: ${rule.title}`),
      onError: (err) => toast.error(getApiErrorMessage(err, 'Could not save this')),
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Wallet className="h-4 w-4 text-primary" /> When do guests pay?
        </CardTitle>
        <CardDescription>
          This counts for every new order, taken by staff or placed from a table&apos;s QR code.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {settings.isError && !settings.data ? (
          <div className="flex flex-col items-start gap-3">
            <p className="text-sm text-muted-foreground">
              {getApiErrorMessage(settings.error, 'Could not load this setting')}
            </p>
            <Button variant="outline" onClick={() => void settings.refetch()}>
              Try again
            </Button>
          </div>
        ) : (
          <div role="radiogroup" aria-label="When guests pay" className="grid gap-3 md:grid-cols-3">
            {RULES.map((rule) => {
              if (!current) return <Skeleton key={rule.value} className="h-44 rounded-xl" />
              const on = rule.value === current
              return (
                <button
                  key={rule.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={!canChange || save.isPending}
                  onClick={() => void choose(rule)}
                  className={cn(
                    'flex flex-col items-start gap-3 rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    on ? 'border-primary bg-primary/5' : 'bg-card',
                    canChange && !on && 'hover:border-primary/40',
                    !canChange && !on && 'opacity-60',
                  )}
                >
                  <span className="flex w-full items-center justify-between">
                    <span
                      className={cn(
                        'flex size-10 items-center justify-center rounded-full',
                        on ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
                      )}
                    >
                      <rule.icon className="size-5" />
                    </span>
                    {on && (
                      <span className="flex items-center gap-1 text-sm font-medium text-primary">
                        <Check className="size-4" /> In use
                      </span>
                    )}
                  </span>
                  <span className="space-y-1">
                    <span className="block font-semibold">{rule.title}</span>
                    <span className="block text-sm text-muted-foreground">{rule.text}</span>
                  </span>
                  <span className="mt-auto text-xs font-medium text-muted-foreground">
                    {rule.suits}
                  </span>
                </button>
              )
            })}
          </div>
        )}
        {!canChange && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Lock className="size-4" /> Only the owner can change this.
          </p>
        )}
      </CardContent>
    </Card>
  )
}
