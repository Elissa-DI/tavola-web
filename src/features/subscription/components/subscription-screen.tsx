import { useMemo, useState } from 'react'
import { CalendarClock, CheckCircle2, Gauge, Lock, Package, Sparkles, TriangleAlert, X } from 'lucide-react'
import { toast } from 'sonner'

import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { useConfirm } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { getApiErrorMessage } from '@/lib/api-error'
import { hasPermission } from '@/lib/access-control'
import { usePermissions } from '@/store/store.hooks'

import { CheckoutDialog } from '@/features/subscription/components/checkout-dialog'
import { PaymentHistory } from '@/features/subscription/components/payment-history'
import { PlanPicker } from '@/features/subscription/components/plan-picker'
import { CYCLE_LABEL, longDate, quotaLabel } from '@/features/subscription/format'
import {
  useCancelScheduledChange,
  usePlans,
  useSubscription,
  useToggleFeature,
} from '@/features/subscription/hooks/use-subscription'
import type {
  FeatureStatus,
  PlanChoice,
  Subscription,
  SubscriptionState,
} from '@/features/subscription/interfaces'

const STATE_LABEL: Record<
  SubscriptionState,
  { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }
> = {
  trialing: { label: 'Trialing', variant: 'secondary' },
  active: { label: 'Active', variant: 'default' },
  past_due: { label: 'Past due', variant: 'destructive' },
  canceled: { label: 'Canceled', variant: 'outline' },
}

export function SubscriptionScreen() {
  const perms = usePermissions()
  const canManage = hasPermission(perms, 'venue.manage_modules')
  const confirm = useConfirm()

  const { data, isLoading, isError, error, refetch } = useSubscription()
  const toggle = useToggleFeature()

  const canPay = hasPermission(perms, 'subscription.manage')
  const plans = usePlans()
  const cancelChange = useCancelScheduledChange()
  const [choice, setChoice] = useState<PlanChoice | null>(null)

  const stats = useMemo(() => {
    const features = data?.features ?? []
    return [
      {
        label: 'Plan',
        value: data?.entitlements.package_name || 'None',
        icon: Package,
        accent: 'primary' as const,
      },
      {
        label: 'Active features',
        value: features.filter((f) => f.enabled).length,
        icon: CheckCircle2,
        accent: 'emerald' as const,
      },
      {
        label: 'In your plan',
        value: features.filter((f) => f.entitled).length,
        icon: Sparkles,
        accent: 'sky' as const,
      },
      {
        label: 'Quotas',
        value: Object.keys(data?.entitlements.quotas ?? {}).length,
        icon: Gauge,
        accent: 'amber' as const,
      },
    ]
  }, [data])

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Subscription" description="Your plan and feature modules." />
        <StatGrid stats={stats} loading />
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="Subscription" description="Your plan and feature modules." />
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-sm text-destructive">
              {getApiErrorMessage(error, 'Could not load your subscription.')}
            </p>
            <Button variant="outline" onClick={() => refetch()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const { entitlements, features } = data
  const sub = data.subscription
  const pendingPlan = plans.data?.packages.find((p) => p.key === sub?.pending_package_key)
  const state = STATE_LABEL[entitlements.state] ?? STATE_LABEL.active
  const quotaEntries = Object.entries(entitlements.quotas ?? {}).filter(
    ([key]) => !key.startsWith('ai_') || entitlements.features.ai_assistant,
  )

  const toggleable = features.filter((f) => f.owner_toggle)
  const platformOnly = features.filter((f) => !f.owner_toggle && f.kind === 'optional')

  const keepPlan = async () => {
    const ok = await confirm({
      title: 'Keep your current plan?',
      description: 'The scheduled change is cancelled and your plan renews as it is.',
      confirmLabel: 'Keep my plan',
      cancelLabel: 'Leave it scheduled',
    })
    if (!ok) return
    cancelChange.mutate(undefined, {
      onSuccess: () => toast.success('The scheduled change was cancelled'),
      onError: (err) => toast.error(getApiErrorMessage(err, 'Could not cancel the change')),
    })
  }

  const onToggle = async (feature: FeatureStatus, enabled: boolean) => {
    const ok = await confirm(
      enabled
        ? {
            title: `Turn on ${feature.name}?`,
            description: `${feature.description}. You can turn it off again at any time.`,
            confirmLabel: 'Turn on',
          }
        : {
            title: `Turn off ${feature.name}?`,
            description:
              'Staff will lose access to this module until it is re-enabled. Existing data is kept.',
            tone: 'destructive',
            confirmLabel: 'Turn off',
          },
    )
    if (!ok) return
    toggle.mutate(
      { feature: feature.key, enabled },
      {
        onSuccess: () =>
          toast.success(`${feature.name} ${enabled ? 'enabled' : 'disabled'}`),
        onError: (err) =>
          toast.error(getApiErrorMessage(err, 'Could not change this feature')),
      },
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Subscription" description="Your plan and feature modules." />

      <StatGrid stats={stats} />

      {/* Current plan */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="font-display text-xl">
                {entitlements.package_name || 'No active plan'}
              </CardTitle>
              <CardDescription>
                {describePeriod(sub, entitlements.active)}
              </CardDescription>
            </div>
            <Badge variant={state.variant}>{state.label}</Badge>
          </div>
        </CardHeader>
        {sub?.state === 'past_due' && (
          <CardContent>
            <p
              role="alert"
              className="flex items-start gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
            >
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              {sub.grace_until && new Date(sub.grace_until) > new Date()
                ? `Payment is due. Optional features stay on until ${longDate(sub.grace_until)}.`
                : 'Payment is due. Optional features are off until the plan is paid.'}
            </p>
          </CardContent>
        )}
        {sub?.pending_change_at && (
          <CardContent>
            <div className="flex flex-col gap-3 rounded-lg bg-accent p-3 text-sm text-accent-foreground sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-start gap-2">
                <CalendarClock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <span>
                  Changing to {pendingPlan?.name ?? sub.pending_package_key}
                  {sub.pending_billing_cycle ? `, ${sub.pending_billing_cycle},` : ''} on{' '}
                  {longDate(sub.pending_change_at)}.
                </span>
              </p>
              {canPay && (
                <Button
                  variant="outline"
                  size="sm"
                  className="shrink-0"
                  disabled={cancelChange.isPending}
                  onClick={() => void keepPlan()}
                >
                  <X /> Cancel the change
                </Button>
              )}
            </div>
          </CardContent>
        )}
        {quotaEntries.length > 0 && (
          <CardContent>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {quotaEntries.map(([key, limit]) => (
                <div key={key} className="rounded-md border border-border p-3">
                  <p className="text-sm text-muted-foreground first-letter:uppercase">
                    {quotaLabel(key)}
                  </p>
                  <p className="text-lg font-semibold">
                    {limit === 0 ? 'Unlimited' : limit}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        )}
      </Card>

      {plans.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-96 rounded-xl" />
          ))}
        </div>
      ) : plans.data ? (
        <PlanPicker
          key={`${sub?.package_key}:${sub?.billing_cycle}`}
          catalog={plans.data}
          features={features}
          canPay={canPay}
          onChoose={setChoice}
        />
      ) : (
        <div className="flex flex-wrap items-center gap-3 text-sm text-destructive">
          {getApiErrorMessage(plans.error, 'Could not load the plans')}
          <Button variant="outline" size="sm" onClick={() => void plans.refetch()}>
            Try again
          </Button>
        </div>
      )}

      {canPay && <PaymentHistory />}

      {/* Feature modules */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Feature modules</CardTitle>
          <CardDescription>
            {canManage
              ? 'Turn entitled features on or off for your venue.'
              : 'You do not have permission to change feature modules.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-1">
          {toggleable.map((f, i) => (
            <div key={f.key}>
              {i > 0 && <Separator className="my-1" />}
              <div className="flex items-center justify-between gap-4 py-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{f.name}</p>
                    {f.locked && (
                      <Badge variant="outline" className="gap-1 text-muted-foreground">
                        <Lock className="h-3 w-3" />
                        Not in plan
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{f.description}</p>
                </div>
                <Switch
                  checked={f.enabled}
                  disabled={!canManage || !f.entitled || toggle.isPending}
                  onCheckedChange={(v) => onToggle(f, v)}
                  aria-label={`Toggle ${f.name}`}
                />
              </div>
            </div>
          ))}

          {platformOnly.length > 0 && (
            <>
              <Separator className="my-2" />
              {platformOnly.map((f) => (
                <div key={f.key} className="flex items-center justify-between gap-4 py-2">
                  <div className="min-w-0">
                    <p className="font-medium">{f.name}</p>
                    <p className="text-sm text-muted-foreground">{f.description}</p>
                  </div>
                  <Badge variant={f.entitled ? 'default' : 'outline'}>
                    {f.entitled ? 'Included' : 'Not in plan'}
                  </Badge>
                </div>
              ))}
            </>
          )}
        </CardContent>
      </Card>

      <CheckoutDialog
        choice={choice}
        testMode={plans.data?.test_mode ?? false}
        onClose={() => setChoice(null)}
      />
    </div>
  )
}

function describePeriod(sub: Subscription | null | undefined, active: boolean): string {
  if (!sub) return 'Choose a plan below to turn on optional features.'
  const cycle = `${CYCLE_LABEL[sub.billing_cycle]} billing`
  if (sub.state === 'trialing' && sub.trial_ends_at) {
    return `Free trial until ${longDate(sub.trial_ends_at)}.`
  }
  if (!sub.current_period_end) {
    return active ? `${cycle}, managed by the Tavola team.` : 'Optional features are off.'
  }
  const ended = new Date(sub.current_period_end) <= new Date()
  return `${cycle}, ${ended ? 'ended' : 'paid until'} ${longDate(sub.current_period_end)}.`
}
