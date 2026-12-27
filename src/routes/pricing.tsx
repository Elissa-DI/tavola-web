import { createFileRoute, Link } from '@tanstack/react-router'
import { Check } from 'lucide-react'

import { Seo } from '@/components/seo'
import { Button } from '@/components/ui/button'
import {
  MODULES,
  PRICING_TIERS,
  PublicShell,
  Section,
  SectionHeading,
  PageIntro,
} from '@/features/marketing'
import { PricingCard } from '@/features/marketing/components/pricing-card'

export const Route = createFileRoute('/pricing')({
  component: PricingPage,
})

function PricingPage() {
  return (
    <PublicShell>
      <Seo
        title="Pricing"
        description="Simple per-venue pricing for Tavola. Starter, Pro and Ultimate — every plan includes the core modules that run your floor; optional modules switch on when you need them."
        canonical="/pricing"
      />

      <PageIntro
        title="Pricing that follows your floor"
        description="One subscription per venue, billed monthly or annually with our team. Every plan ships the core that runs service; you add the rest as you grow."
      />

      <Section className="pt-16">
        <div className="grid items-start gap-6 lg:grid-cols-3">
          {PRICING_TIERS.map((tier) => (
            <PricingCard key={tier.key} tier={tier} />
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-muted-foreground">
          Prices are a starting point. Exact billing — and dedicated,
          isolated instances — are arranged with our team.{' '}
          <Link to="/contact" className="text-primary underline underline-offset-4">
            Talk to us
          </Link>
          .
        </p>
      </Section>

      <Section className="border-t border-border bg-muted/30 pt-16">
        <SectionHeading
          title="Always on, in every plan"
          description="Menu, tables, orders and invoices are core — they run the floor, so they are never behind a plan."
        />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2">
          {MODULES.filter((m) => m.key !== 'loyalty').map((module) => (
            <li
              key={module.key}
              className="flex items-start gap-3 rounded-xl border border-border bg-card p-5"
            >
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-champagne text-champagne-foreground">
                <Check className="h-3.5 w-3.5" />
              </span>
              <div>
                <p className="font-medium">{module.name}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {module.tagline}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section>
        <div className="mx-auto max-w-2xl rounded-2xl border border-border bg-card p-10 text-center">
          <h2 className="font-display text-2xl font-semibold tracking-tight">
            Not sure which plan fits?
          </h2>
          <p className="mx-auto mt-3 max-w-md leading-relaxed text-muted-foreground">
            Tell us how many stations you run and what you want guests to feel.
            We will point you at the right plan — no pressure.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link to="/contact">Talk to us</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/help">Read the FAQ</Link>
            </Button>
          </div>
        </div>
      </Section>
    </PublicShell>
  )
}
