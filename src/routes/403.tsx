import { createFileRoute, Link } from '@tanstack/react-router'

import { Seo } from '@/components/seo'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/403')({
  component: ForbiddenPage,
})

function ForbiddenPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center">
      <Seo title="Access denied" noindex />
      <p className="font-display text-7xl font-semibold text-primary">403</p>
      <h1 className="text-2xl font-semibold">You don’t have access to this page</h1>
      <p className="max-w-md text-muted-foreground">
        Your role doesn’t include permission for this area. Ask an owner or manager if
        you think this is a mistake.
      </p>
      <Button asChild>
        <Link to="/dashboard">Back to dashboard</Link>
      </Button>
    </div>
  )
}
