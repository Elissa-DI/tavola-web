import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import {
  LegalDoc,
  PublicShell,
  PageIntro,
  type LegalSection,
} from '@/features/marketing'

export const Route = createFileRoute('/privacy')({
  component: PrivacyPage,
})

const SECTIONS: LegalSection[] = [
  {
    heading: 'What this covers',
    body: [
      'This notice describes how Tavola handles information when a venue uses the platform and when a guest interacts with a venue through it — for example by scanning a QR menu or claiming a loyalty treat.',
      'Each venue is the controller of its own guest data. Tavola processes that data on the venue’s behalf to provide the service.',
    ],
  },
  {
    heading: 'Information we process',
    body: [
      'Venue and staff accounts: names, email addresses, roles and the activity needed to operate the floor and keep the account secure.',
      'Guest data: lightweight guest identity (such as an email or phone number) with consent, plus loyalty activity like visits, treats and birthdays where a venue enables those features.',
      'Operational data: orders, tickets, invoices and payments created in the normal course of service.',
    ],
  },
  {
    heading: 'How we use it',
    body: [
      'To run the modules a venue has switched on, to secure accounts, to send transactional messages such as receipts and loyalty reminders, and to improve the reliability of the service.',
      'We do not sell personal data. AI features operate only on a venue’s own structured menu and do not use guest data to train shared models.',
    ],
  },
  {
    heading: 'Retention and tenancy',
    body: [
      'Data is scoped to the venue that owns it. Pooled venues are strictly separated by tenant; a dedicated instance keeps its data in its own database.',
      'Records are kept for as long as the venue’s account is active or as required for legitimate business and legal purposes, then deleted or anonymised.',
    ],
  },
  {
    heading: 'Your choices',
    body: [
      'Guests can ask the venue they interacted with to access or delete their data. Venue staff can manage account data from their dashboard.',
      'Questions about this notice can be sent to us at any time via the contact page.',
    ],
  },
]

function PrivacyPage() {
  return (
    <PublicShell>
      <Seo
        title="Privacy"
        description="How Tavola handles venue and guest information. A draft privacy notice for review."
        canonical="/privacy"
      />
      <PageIntro
        title="Privacy notice"
        description="How information moves through Tavola, who controls it, and the choices venues and guests have."
      />
      <LegalDoc updated="December 2026" sections={SECTIONS} />
    </PublicShell>
  )
}
