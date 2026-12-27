import { createFileRoute, Link } from '@tanstack/react-router'
import { LifeBuoy, Mail } from 'lucide-react'

import { Seo } from '@/components/seo'
import { env } from '@/config/env'
import { ContactForm, PublicShell, Section } from '@/features/marketing'

export const Route = createFileRoute('/contact')({
  component: ContactPage,
})

const DETAILS = [
  ...(env.supportEmail
    ? [
        {
          icon: Mail,
          title: 'Email',
          body: env.supportEmail,
          note: 'The best way to reach a human.',
        },
      ]
    : []),
  {
    icon: LifeBuoy,
    title: 'Already a venue?',
    body: 'Help centre',
    note: 'Answers to the common questions.',
  },
]

function ContactPage() {
  return (
    <PublicShell>
      <Seo
        title="Contact"
        description="Get in touch with the Tavola team. Tell us about your venue and we will help you find the right plan and get your floor set up."
        canonical="/contact"
      />

      <Section className="pt-16">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              Let's talk about your floor
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              Whether you run one bar or a group of restaurants, tell us what
              you need and we will take it from there.
            </p>

            <div className="mt-10 space-y-6">
              {DETAILS.map((detail) => (
                <div key={detail.title} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                    <detail.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {detail.title}
                    </p>
                    {detail.title === 'Already a venue?' ? (
                      <Link
                        to="/help"
                        className="font-display text-lg font-semibold tracking-tight text-primary underline-offset-4 hover:underline"
                      >
                        {detail.body}
                      </Link>
                    ) : (
                      <p className="font-display text-lg font-semibold tracking-tight">
                        {detail.body}
                      </p>
                    )}
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {detail.note}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-7 shadow-sm sm:p-9">
            {env.supportEmail ? (
              <ContactForm />
            ) : (
              <p className="text-muted-foreground">
                Email contact isn't set up yet. The help centre covers the common
                questions in the meantime.
              </p>
            )}
          </div>
        </div>
      </Section>
    </PublicShell>
  )
}
