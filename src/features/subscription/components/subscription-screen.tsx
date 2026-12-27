import { useMemo } from 'react'
import { CheckCircle2, Gauge, Lock, Package, Sparkles } from 'lucide-react'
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

import {
  useSubscription,
  useToggleFeature,
} from '@/features/subscription/hooks/use-subscription'
import type {
  FeatureStatus,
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
  const state = STATE_LABEL[entitlements.state] ?? STATE_LABEL.active
  const quotaEntries = Object.entries(entitlements.quotas ?? {})

  const toggleable = features.filter((f) => f.owner_toggle)
  const platformOnly = features.filter((f) => !f.owner_toggle && f.kind === 'optional')

  const onToggle = async (feature: FeatureStatus, enabled: boolean) => {
    if (!enabled) {
      const ok = await confirm({
        title: `Turn off ${feature.name}?`,
        description:
          'Staff will lose access to this module until it is re-enabled. Existing data is kept.',
        tone: 'destructive',
        confirmLabel: 'Turn off',
      })
      if (!ok) return
    }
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
                {entitlements.active
                  ? 'Optional features are active on your plan.'
                  : 'Optional features are currently inactive.'}
              </CardDescription>
            </div>
            <Badge variant={state.variant}>{state.label}</Badge>
          </div>
        </CardHeader>
        {quotaEntries.length > 0 && (
          <CardContent>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {quotaEntries.map(([key, limit]) => (
                <div key={key} className="rounded-md border border-border p-3">
                  <p className="text-xs uppercase text-muted-foreground">
                    {key.replace(/_/g, ' ')}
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
    </div>
  )
}
