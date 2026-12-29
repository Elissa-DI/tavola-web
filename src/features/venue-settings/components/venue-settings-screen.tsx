import { PageHeader } from '@/components/page-header'
import { PayTimingCard } from './pay-timing-card'

export function VenueSettingsScreen() {
  return (
    <div className="space-y-6">
      <PageHeader title="Venue settings" description="The rules your team works by." />
      <PayTimingCard />
    </div>
  )
}
