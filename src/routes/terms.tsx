import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import {
  LegalDoc,
  PublicShell,
  PageIntro,
  type LegalSection,
} from '@/features/marketing'

export const Route = createFileRoute('/terms')({
  component: TermsPage,
})

const SECTIONS: LegalSection[] = [
  {
    heading: 'Agreement to these terms',
    body: [
      'These terms govern a venue’s use of Tavola. By using the platform, the venue and its staff agree to them. If you are accepting on behalf of a venue, you confirm you are authorised to do so.',
    ],
  },
  {
    heading: 'The service',
    body: [
      'Tavola provides a modular platform for running a venue’s floor: menu, tables, orders, invoices and optional modules such as loyalty and the AI assistant.',
      'Venues are provisioned by our team. Core modules are always available; optional modules are enabled per venue and may depend on the subscription plan in effect.',
    ],
  },
  {
    heading: 'Subscriptions and billing',
    body: [
      'Access is sold as a per-venue subscription on a monthly or annual cycle. A plan defines which modules are available and any usage limits.',
      'A subscription may be trialing, active, past due or canceled. A past-due or canceled venue keeps read access for a grace period; non-core writes may be blocked until the account is brought current.',
    ],
  },
  {
    heading: 'Acceptable use',
    body: [
      'Venues are responsible for the accuracy of their menu, prices and guest communications, and for using the platform lawfully and with appropriate consent for guest data.',
      'You agree not to misuse the service, attempt to breach its security, or use it to send unsolicited messages.',
    ],
  },
  {
    heading: 'Availability and liability',
    body: [
      'We work to keep Tavola reliable, but the service is provided “as is” without warranties except where required by law. Specific availability commitments, where offered, are set out in a separate agreement.',
      'To the extent permitted by law, Tavola is not liable for indirect or consequential losses arising from use of the service.',
    ],
  },
  {
    heading: 'Changes and termination',
    body: [
      'We may update these terms; material changes will be communicated before they take effect. A venue may stop using the service at any time, subject to the billing terms of its plan.',
    ],
  },
]

function TermsPage() {
  return (
    <PublicShell>
      <Seo
        title="Terms"
        description="The terms that govern use of Tavola. A draft for review."
        canonical="/terms"
      />
      <PageIntro
        title="Terms of service"
        description="The ground rules for using Tavola — what we provide, how billing works, and what we each agree to."
      />
      <LegalDoc updated="December 2026" sections={SECTIONS} />
    </PublicShell>
  )
}
