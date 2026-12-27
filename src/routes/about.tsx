import { createFileRoute, Link } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { Button } from '@/components/ui/button'
import {
  PRINCIPLES,
  PublicShell,
  Section,
  SectionHeading,
  PageIntro,
} from '@/features/marketing'

export const Route = createFileRoute('/about')({
  component: AboutPage,
})

function AboutPage() {
  return (
    <PublicShell>
      <Seo
        title="About"
        description="Tavola is a modular, multi-tenant platform that lets any venue — restaurant, bar, café or hybrid — run its whole floor from one system, and turn features on only as it needs them."
        canonical="/about"
      />

      <PageIntro
        title="A venue is not always a restaurant"
        description="Tavola grew out of a simple belief: a venue should run its floor from one calm, coherent system — and pay only for the parts it actually uses."
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
          <div className="space-y-6 text-lg leading-relaxed text-muted-foreground">
            <p>
              A restaurant, a bar, or a mix of both can run everything that
              happens between the door and the bill: the menu, the tables, the
              orders, the kitchen and bar stations, the waiters, the invoices
              and the loyalty.
            </p>
            <p>
              Everything beyond the core is a module the venue turns on or off.
              You only see what you switch on. The same
              platform serves a single café on the shared pool and a restaurant
              group that wants its own isolated instance — one codebase, your
              choice of shape.
            </p>
            <p>
              The system earns its place by being dependable first and clever
              second. We are building an assistant that answers guests from your
              real menu, and the floor will never depend on it.
            </p>
          </div>

          <aside className="rounded-2xl border border-border bg-muted/40 p-8">
            <h2 className="font-display text-xl font-semibold tracking-tight">
              What Tavola runs
            </h2>
            <ul className="mt-5 space-y-3 text-sm leading-relaxed text-muted-foreground">
              <li>Structured menus with a live QR surface for guests</li>
              <li>Floor zones, rooms and live table state</li>
              <li>Orders that fan out to stations and reach waiters</li>
              <li>Invoices, partial payments, tips and refunds</li>
              <li>Loyalty programs, promotions and birthdays</li>
              <li>Roles and permissions, enforced on the server</li>
            </ul>
          </aside>
        </div>
      </Section>

      <Section className="border-y border-border bg-muted/30">
        <SectionHeading
          title="The principles we build on"
          description="Four ideas shape every decision — from how the database is scoped to how a button is labelled."
        />
        <div className="mt-12 grid gap-8 sm:grid-cols-2">
          {PRINCIPLES.map((principle, index) => (
            <div key={principle.title} className="flex gap-5">
              <span className="font-display text-2xl font-semibold text-primary/40">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <h3 className="font-display text-xl font-semibold tracking-tight">
                  {principle.title}
                </h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">
                  {principle.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-semibold tracking-tight">
            See it on your own floor
          </h2>
          <p className="mx-auto mt-4 max-w-lg leading-relaxed text-muted-foreground">
            We set venues up ourselves, so getting started is a conversation,
            not a credit-card form.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link to="/contact">Talk to us</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/pricing">See pricing</Link>
            </Button>
          </div>
        </div>
      </Section>
    </PublicShell>
  )
}
