import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, Check } from 'lucide-react'

import { Seo } from '@/components/seo'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  HOW_IT_WORKS,
  MODULES,
  PRICING_TIERS,
  PRINCIPLES,
  PublicShell,
  Section,
  SectionHeading,
} from '@/features/marketing'
import { PricingCard } from '@/features/marketing/components/pricing-card'

export const Route = createFileRoute('/')({
  component: LandingPage,
})

function LandingPage() {
  return (
    <PublicShell>
      <Seo
        title="Run your floor from one system"
        description="Tavola is the modular platform for restaurants and bars: menu, tables, orders, kitchen and bar stations, invoices and loyalty."
        canonical="/"
      />
      <Hero />
      <Modules />
      <HowItWorks />
      <PricingTeaser />
      <FinalCta />
    </PublicShell>
  )
}

/* ─── Hero ──────────────────────────────────────────────────────────────── */

function Hero() {
  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      {/* Champagne glow + base vignette — tokens only, decorative. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_85%_8%,hsl(var(--champagne)/0.18),transparent_60%)]"
      />
      <div className="container relative grid gap-14 py-20 sm:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10 lg:py-28">
        <div className="max-w-xl">
          <p className="animate-fade-in-up text-sm font-medium text-primary-foreground/70 motion-reduce:animate-none">
            Hospitality, run end to end
          </p>
          <h1
            className="mt-4 animate-fade-in-up font-display text-[2.75rem] font-semibold leading-[1.05] tracking-tight [animation-delay:60ms] motion-reduce:animate-none sm:text-6xl"
          >
            One system to run your restaurant or bar
          </h1>
          <p
            className="mt-6 max-w-lg animate-fade-in-up text-lg leading-relaxed text-primary-foreground/80 [animation-delay:120ms] motion-reduce:animate-none"
          >
            Menu, tables, orders, kitchen and bar stations, invoices and
            loyalty, working together from the first scan of the QR code to
            the paid bill.
          </p>
          <div className="mt-9 flex animate-fade-in-up flex-wrap items-center gap-3 [animation-delay:180ms] motion-reduce:animate-none">
            <Button
              asChild
              size="lg"
              className="bg-champagne text-champagne-foreground shadow-sm hover:bg-champagne/90"
            >
              <Link to="/contact">Get started</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
            >
              <Link to="/pricing">
                See pricing
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>

        <ServicePass />
      </div>
    </section>
  )
}

interface Ticket {
  station: string
  item: string
  state: 'ready' | 'preparing' | 'queued'
}

const PASS_TICKETS: Ticket[] = [
  { station: 'Inside bar', item: '2× Negroni', state: 'ready' },
  { station: 'Kitchen', item: 'Pan-roast sea bass', state: 'preparing' },
  { station: 'Kitchen', item: 'Burrata, blood orange', state: 'queued' },
]

const STATE_STYLES: Record<Ticket['state'], { dot: string; label: string }> = {
  ready: { dot: 'bg-champagne', label: 'Ready' },
  preparing: { dot: 'bg-primary-foreground/70', label: 'Preparing' },
  queued: { dot: 'bg-primary-foreground/30', label: 'Queued' },
}

/** A product-true "service pass": the heart of the system, made tangible. */
function ServicePass() {
  return (
    <div className="animate-fade-in-up [animation-delay:240ms] motion-reduce:animate-none">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-primary-foreground/15 bg-background/10 p-5 shadow-2xl backdrop-blur-sm sm:p-6">
        <div className="flex items-center justify-between border-b border-primary-foreground/15 pb-4">
          <div>
            <p className="font-display text-lg font-semibold">Table 12</p>
            <p className="text-xs text-primary-foreground/70">
              Seated · party of 4 · the pass
            </p>
          </div>
          <span className="rounded-full bg-primary-foreground/10 px-3 py-1 text-xs font-medium">
            Order #0481
          </span>
        </div>

        <ul className="mt-4 space-y-2.5">
          {PASS_TICKETS.map((ticket) => {
            const style = STATE_STYLES[ticket.state]
            return (
              <li
                key={ticket.item}
                className="flex items-center justify-between rounded-xl bg-background/10 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium">{ticket.item}</p>
                  <p className="text-xs text-primary-foreground/60">
                    {ticket.station}
                  </p>
                </div>
                <span className="flex items-center gap-2 text-xs font-medium">
                  <span className={cn('h-2 w-2 rounded-full', style.dot)} />
                  {style.label}
                </span>
              </li>
            )
          })}
        </ul>

        <div className="mt-4 flex items-center gap-3 rounded-xl border border-champagne/40 bg-champagne/10 px-4 py-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-champagne text-xs font-semibold text-champagne-foreground">
            M
          </span>
          <p className="text-xs leading-snug text-primary-foreground/85">
            Drinks ready — <span className="font-medium">Mara</span> notified to
            run table 12.
          </p>
        </div>
      </div>
    </div>
  )
}

/* ─── Modules (bento — orders engine gets the large tile) ───────────────── */

function Modules() {
  const [featured, ...rest] = MODULES

  return (
    <Section>
      <SectionHeading
        title="Everything the floor needs, in one place"
        description="Five surfaces that work as one. Four are always on; loyalty switches on when you are ready for it."
      />

      <div className="mt-12 grid gap-5 lg:grid-cols-3">
        {/* The orders engine — the heart of the system — spans two columns. */}
        <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-primary/40 bg-primary p-8 text-primary-foreground lg:col-span-2 lg:row-span-2">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_70%_at_90%_10%,hsl(var(--champagne)/0.16),transparent_60%)]"
          />
          <div className="relative flex flex-1 flex-col">
            <featured.icon className="h-7 w-7 text-champagne" />
            <p className="mt-6 text-sm font-medium text-champagne">
              {featured.tagline}
            </p>
            <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              {featured.name}
            </h3>
            <p className="mt-4 max-w-xl leading-relaxed text-primary-foreground/80">
              {featured.description}
            </p>
            <ul className="mt-auto grid gap-2.5 pt-8 sm:grid-cols-2">
              {featured.points.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-sm">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-champagne" />
                  <span className="text-primary-foreground/85">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </article>

        {rest.map((module, i) => (
          <article
            key={module.key}
            className={cn(
              'flex flex-col rounded-2xl border border-border bg-card p-7 transition-colors hover:border-primary/40',
              // The last tile fills the row the large tile leaves open.
              i === rest.length - 1 && 'lg:col-span-2',
            )}
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <module.icon className="h-5 w-5" />
            </span>
            <p className="mt-5 text-sm font-medium text-primary">
              {module.tagline}
            </p>
            <h3 className="mt-1.5 font-display text-xl font-semibold tracking-tight">
              {module.name}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {module.description}
            </p>
          </article>
        ))}
      </div>
    </Section>
  )
}

/* ─── How it works (a genuine sequence → numbered markers are honest) ───── */

function HowItWorks() {
  return (
    <Section className="border-y border-border bg-muted/30">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <SectionHeading
          title="From set-up to the next visit"
          description="Tavola follows the rhythm of a service — stand it up once, then let it carry each shift from the first scan to the goodbye."
        />

        <ol className="space-y-8">
          {HOW_IT_WORKS.map((step, index) => (
            <li key={step.title} className="flex gap-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-primary/30 font-display text-lg font-semibold text-primary">
                {index + 1}
              </span>
              <div className="pt-1">
                <h3 className="font-display text-xl font-semibold tracking-tight">
                  {step.title}
                </h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-16 grid gap-6 border-t border-border pt-12 sm:grid-cols-2 lg:grid-cols-4">
        {PRINCIPLES.map((principle) => (
          <div key={principle.title}>
            <h4 className="font-display text-base font-semibold tracking-tight">
              {principle.title}
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {principle.description}
            </p>
          </div>
        ))}
      </div>
    </Section>
  )
}

/* ─── Pricing teaser ────────────────────────────────────────────────────── */

function PricingTeaser() {
  return (
    <Section>
      <SectionHeading
        align="center"
        title="One price per venue. No per-seat games."
        description="Start on Starter, grow into Pro, and move to Ultimate when you need no limits or an instance of your own. Every tier includes the core that runs your floor."
      />

      <div className="mt-14 grid items-start gap-6 lg:grid-cols-3">
        {PRICING_TIERS.map((tier) => (
          <PricingCard key={tier.key} tier={tier} />
        ))}
      </div>

      <div className="mt-10 text-center">
        <Button asChild variant="link" className="text-primary">
          <Link to="/pricing">
            Compare the plans in full
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </Section>
  )
}

/* ─── Final CTA band ────────────────────────────────────────────────────── */

function FinalCta() {
  return (
    <section className="border-t border-border bg-background">
      <div className="container pb-24 pt-4">
        <div className="relative overflow-hidden rounded-3xl bg-primary px-8 py-16 text-center text-primary-foreground sm:px-16 sm:py-20">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_80%_at_50%_0%,hsl(var(--champagne)/0.2),transparent_60%)]"
          />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Give your floor one place to run
            </h2>
            <p className="mx-auto mt-4 max-w-xl leading-relaxed text-primary-foreground/80">
              Tell us about your venue and we will set you up — menu, tables,
              stations and all.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button
                asChild
                size="lg"
                className="bg-champagne text-champagne-foreground hover:bg-champagne/90"
              >
                <Link to="/contact">Talk to us</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                <Link to="/sign-in">Sign in</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
