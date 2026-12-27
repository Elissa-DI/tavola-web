import { createFileRoute, Link } from '@tanstack/react-router'
import { ChevronDown } from 'lucide-react'

import { Seo } from '@/components/seo'
import { FAQS, PublicShell, Section, PageIntro } from '@/features/marketing'

export const Route = createFileRoute('/help')({
  component: HelpPage,
})

function HelpPage() {
  return (
    <PublicShell>
      <Seo
        title="Help & FAQ"
        description="Answers to common questions about Tavola: getting set up, modules, the AI assistant, dedicated instances and billing."
        canonical="/help"
      />

      <PageIntro
        title="Help & frequently asked questions"
        description="The quick answers first. If something here does not cover it, we are one message away."
      />

      <Section className="pt-16">
        <div className="mx-auto max-w-3xl">
          <div className="divide-y divide-border rounded-2xl border border-border bg-card">
            {FAQS.map((faq) => (
              <details key={faq.question} className="group px-6 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-medium">
                  <span className="font-display text-lg tracking-tight">
                    {faq.question}
                  </span>
                  <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" />
                </summary>
                <p className="pb-6 leading-relaxed text-muted-foreground">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>

          <div className="mt-10 rounded-2xl border border-border bg-muted/40 p-8 text-center">
            <h2 className="font-display text-xl font-semibold tracking-tight">
              Still have a question?
            </h2>
            <p className="mx-auto mt-2 max-w-md leading-relaxed text-muted-foreground">
              Send us the details of your venue and we will get back to you with
              a straight answer.
            </p>
            <Link
              to="/contact"
              className="mt-5 inline-flex h-10 items-center justify-center rounded-md bg-primary px-8 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90"
            >
              Contact us
            </Link>
          </div>
        </div>
      </Section>
    </PublicShell>
  )
}
