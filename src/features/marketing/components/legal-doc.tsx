import { AlertTriangle } from 'lucide-react'

import { Section } from './section'

export interface LegalSection {
  heading: string
  body: string[]
}

/**
 * Shared layout for the privacy and terms pages. Renders a clear "draft" notice
 * so the placeholder legal copy is never mistaken for a reviewed agreement.
 */
export function LegalDoc({
  updated,
  sections,
}: {
  updated: string
  sections: LegalSection[]
}) {
  return (
    <Section className="pt-16">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-start gap-3 rounded-xl border border-champagne/60 bg-champagne/15 p-4 text-sm leading-relaxed">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-champagne-foreground" />
          <p className="text-foreground/80">
            <span className="font-medium text-foreground">Draft.</span> This is
            placeholder copy for layout and review only — it is not legal advice
            and has not been reviewed by counsel. Final terms will replace it
            before launch.
          </p>
        </div>

        <p className="mt-6 text-sm text-muted-foreground">
          Last updated {updated}
        </p>

        <div className="mt-8 space-y-10">
          {sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-display text-2xl font-semibold tracking-tight">
                {section.heading}
              </h2>
              <div className="mt-3 space-y-4 leading-relaxed text-muted-foreground">
                {section.body.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </Section>
  )
}
