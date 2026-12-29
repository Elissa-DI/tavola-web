import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { AuditsScreen } from '@/features/audit'

export const Route = createFileRoute('/_authenticated/audits')({
  component: () => (
    <>
      <Seo title="Audits" noindex />
      <AuditsScreen source="venue" />
    </>
  ),
})
