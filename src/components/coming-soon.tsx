import { Hammer } from 'lucide-react'

import { PageHeader } from '@/components/page-header'
import { Card, CardContent } from '@/components/ui/card'

/** Consistent placeholder for a module whose UI isn't built yet. */
export function ComingSoon({
  title,
  description,
  note,
}: {
  title: string
  description?: string
  note?: string
}) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
          <div className="rounded-full bg-primary/10 p-4 text-primary">
            <Hammer className="h-7 w-7" />
          </div>
          <h2 className="text-lg font-semibold">Coming soon</h2>
          <p className="max-w-md text-sm text-muted-foreground">
            {note ?? 'This module is wired to the backend and will be built out next.'}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
