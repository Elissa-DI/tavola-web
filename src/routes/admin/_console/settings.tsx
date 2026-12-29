import { createFileRoute } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { SettingsScreen } from '@/features/platform'

export const Route = createFileRoute('/admin/_console/settings')({
  component: () => (
    <>
      <Seo title="Settings · Platform" noindex />
      <SettingsScreen />
    </>
  ),
})
