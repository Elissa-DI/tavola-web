import { ArrowDownRight, ArrowUpRight, Check, Minus, RefreshCw } from 'lucide-react'
import { useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { money, quotaLabel } from '@/features/subscription/format'
import type {
  BillingCycle,
  FeatureStatus,
  Plan,
  PlanCatalog,
  PlanChoice,
} from '@/features/subscription/interfaces'
import { cn } from '@/lib/utils'

const priceOf = (plan: Plan, cycle: BillingCycle) =>
  cycle === 'annual' ? plan.annual_cents : plan.monthly_cents

/** Side-by-side plans with the venue's own one marked. */
export function PlanPicker({
  catalog,
  features,
  canPay,
  onChoose,
}: {
  catalog: PlanCatalog
  features: FeatureStatus[]
  canPay: boolean
  onChoose: (choice: PlanChoice) => void
}) {
  const sub = catalog.subscription
  const [cycle, setCycle] = useState<BillingCycle>(sub?.billing_cycle ?? 'monthly')
  const currentPlan = catalog.packages.find((p) => p.key === sub?.package_key)
  const optional = features.filter((f) => f.kind === 'optional')
  const quotas = [...new Set(catalog.packages.flatMap((p) => Object.keys(p.quotas ?? {})))].sort()

  const saving = Math.max(
    0,
    ...catalog.packages.map((p) =>
      p.monthly_cents > 0 && p.annual_cents > 0
        ? Math.round((1 - p.annual_cents / (p.monthly_cents * 12)) * 100)
        : 0,
    ),
  )

  return (
    <section aria-labelledby="plans-title" className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="plans-title" className="text-xl font-semibold">
            Compare plans
          </h2>
          <p className="text-sm text-muted-foreground">
            {canPay
              ? 'You see exactly what changes and what it costs before you pay.'
              : 'Only an owner can change the plan.'}
          </p>
        </div>
        <div role="group" aria-label="Billing" className="flex self-start rounded-lg border bg-card p-1">
          {(['monthly', 'annual'] as const).map((c) => (
            <Button
              key={c}
              type="button"
              size="sm"
              variant={cycle === c ? 'default' : 'ghost'}
              aria-pressed={cycle === c}
              onClick={() => setCycle(c)}
            >
              {c === 'monthly' ? 'Monthly' : 'Annual'}
              {c === 'annual' && saving > 0 && (
                <span className="text-xs opacity-80">save up to {saving}%</span>
              )}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {catalog.packages.map((plan) => {
          const samePlan = plan.key === sub?.package_key
          const current = samePlan && cycle === sub?.billing_cycle
          const price = priceOf(plan, cycle)
          const higher =
            !currentPlan ||
            plan.tier_rank > currentPlan.tier_rank ||
            (samePlan && cycle === 'annual')
          const Icon = current ? RefreshCw : higher ? ArrowUpRight : ArrowDownRight
          return (
            <article
              key={plan.id}
              className={cn(
                'flex flex-col rounded-xl border bg-card p-5',
                samePlan && 'border-primary ring-1 ring-primary',
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-lg font-semibold">{plan.name}</h3>
                {samePlan && <Badge>Current plan</Badge>}
              </div>
              {plan.description && (
                <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>
              )}
              <p className="mt-4 flex items-baseline gap-1.5">
                {price > 0 ? (
                  <>
                    <span className="font-display text-3xl font-semibold tabular-nums">
                      {money(price, catalog.currency)}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      / {cycle === 'annual' ? 'year' : 'month'}
                    </span>
                  </>
                ) : (
                  <span className="font-display text-2xl font-semibold">Talk to us</span>
                )}
              </p>

              <ul className="mt-5 flex-1 space-y-2 text-sm">
                {quotas.map((key) => {
                  // An allowance for a feature the plan lacks would mislead.
                  if (key.startsWith('ai_') && !plan.features?.includes('ai_assistant')) return null
                  const limit = plan.quotas?.[key] ?? 0
                  return (
                    <li key={key} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                      {limit === 0
                        ? `Unlimited ${quotaLabel(key)}`
                        : `Up to ${limit} ${quotaLabel(key)}`}
                    </li>
                  )
                })}
                {optional.map((f) => {
                  const has = plan.features?.includes(f.key)
                  return (
                    <li
                      key={f.key}
                      className={cn('flex items-start gap-2', !has && 'text-muted-foreground/70')}
                    >
                      {has ? (
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                      ) : (
                        <Minus className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                      )}
                      <span>
                        <span className="sr-only">{has ? 'Includes ' : 'Does not include '}</span>
                        {f.name}
                      </span>
                    </li>
                  )
                })}
              </ul>

              {canPay && (
                <div className="mt-6">
                  {price > 0 && plan.active ? (
                    <Button
                      className="w-full"
                      variant={current || !higher ? 'outline' : 'default'}
                      disabled={!catalog.checkout_available}
                      onClick={() => onChoose({ package_key: plan.key, billing_cycle: cycle })}
                    >
                      <Icon />
                      {current
                        ? 'Renew this plan'
                        : samePlan
                          ? `Switch to ${cycle}`
                          : `Choose ${plan.name}`}
                    </Button>
                  ) : (
                    <p className="text-center text-sm text-muted-foreground">
                      {plan.active ? 'Arranged with the Tavola team' : 'No longer sold'}
                    </p>
                  )}
                </div>
              )}
            </article>
          )
        })}
      </div>
      {canPay && !catalog.checkout_available && (
        <p className="text-sm text-muted-foreground">
          Online payment is not connected yet. Contact Tavola to change your plan.
        </p>
      )}
    </section>
  )
}
