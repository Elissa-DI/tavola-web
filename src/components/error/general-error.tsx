import { Link } from '@tanstack/react-router'
import { House, RotateCcw, TriangleAlert } from 'lucide-react'

import { Button } from '@/components/ui/button'

interface GeneralErrorProps {
  error?: unknown
  reset?: () => void
}

/** After a deploy, an open tab can ask for a page file that no longer exists. */
const isOutdatedTab = (error: unknown): boolean =>
  error instanceof Error &&
  /dynamically imported module|importing a module script|preload css/i.test(error.message)

/**
 * Shown in place of a screen that crashed. The technical message goes to the
 * console (React logs it), never to the person using the page.
 */
export default function GeneralError({ error, reset }: GeneralErrorProps) {
  const outdated = isOutdatedTab(error)
  return (
    <div
      role="alert"
      className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center"
    >
      <span className="rounded-full bg-destructive/10 p-4 text-destructive">
        <TriangleAlert className="h-7 w-7" />
      </span>
      <h1 className="text-2xl font-semibold">
        {outdated ? 'Tavola was updated' : 'This page stopped working'}
      </h1>
      <p className="max-w-md text-muted-foreground">
        {outdated
          ? 'Reload to get the latest version. You will stay signed in.'
          : 'Something went wrong on our side. Try again, and if it keeps happening, tell us what you were doing.'}
      </p>
      <div className="flex gap-3">
        <Button onClick={() => (outdated || !reset ? window.location.reload() : reset())}>
          <RotateCcw className="h-4 w-4" /> {outdated ? 'Reload' : 'Try again'}
        </Button>
        <Button variant="outline" asChild>
          <Link to="/">
            <House className="h-4 w-4" /> Home
          </Link>
        </Button>
      </div>
    </div>
  )
}
