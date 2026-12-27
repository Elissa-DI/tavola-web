import { Link } from '@tanstack/react-router'
import { Check, Clock } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { PricingTier } from '@/features/marketing/content'

/** A single pricing tier. The featured tier lifts with a primary ring. */
export function PricingCard({ tier }: { tier: PricingTier }) {
  return (
    <div
      className={cn(
        'relative flex flex-col rounded-2xl border bg-card p-7 shadow-sm',
        tier.featured
          ? 'border-primary/60 ring-1 ring-primary/40 lg:-translate-y-2'
          : 'border-border',
      )}
    >
      {tier.featured ? (
        <span className="absolute right-6 top-6 rounded-full bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground">
          Recommended
        </span>
      ) : null}

      <h3 className="font-display text-2xl font-semibold tracking-tight">
        {tier.name}
      </h3>
      <p className="mt-2 min-h-10 text-sm leading-relaxed text-muted-foreground">
        {tier.blurb}
      </p>

      <div className="mt-6 flex items-baseline gap-2">
        <span className="font-display text-4xl font-semibold tracking-tight">
          {tier.priceLabel}
        </span>
        <span className="text-sm text-muted-foreground">{tier.period}</span>
      </div>

      <ul className="mb-8 mt-7 space-y-3 text-sm">
        {tier.features.map((feature) => (
          <li key={feature} className="flex items-start gap-3">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-champagne text-champagne-foreground">
              <Check className="h-3 w-3" />
            </span>
            <span className="leading-relaxed">{feature}</span>
          </li>
        ))}
        {tier.soon?.map((feature) => (
          <li key={feature} className="flex items-start gap-3 text-muted-foreground">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted">
              <Clock className="h-3 w-3" />
            </span>
            <span className="leading-relaxed">
              {feature}
              <span className="ml-2 rounded-full border px-2 py-0.5 text-xs">Soon</span>
            </span>
          </li>
        ))}
      </ul>

      <Button
        asChild
        size="lg"
        variant={tier.featured ? 'default' : 'outline'}
        className="mt-auto w-full"
      >
        <Link to="/contact">
          {tier.cta}
        </Link>
      </Button>
    </div>
  )
}
