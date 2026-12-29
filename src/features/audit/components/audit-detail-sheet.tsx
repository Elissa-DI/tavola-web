import { Link } from '@tanstack/react-router'
import { ArrowRight, X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import type { AuditEntry, AuditSource } from '@/features/audit/interfaces'
import { ACTOR_META, formatWhen, ResultBadge } from '@/features/audit/table/audit-columns'

/** Everything recorded about one entry. */
export function AuditDetailSheet({
  entry,
  source,
  onClose,
}: {
  entry: AuditEntry | null
  source: AuditSource
  onClose: () => void
}) {
  return (
    <Sheet open={entry !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        {entry && <Detail entry={entry} source={source} onClose={onClose} />}
      </SheetContent>
    </Sheet>
  )
}

function Detail({
  entry,
  source,
  onClose,
}: {
  entry: AuditEntry
  source: AuditSource
  onClose: () => void
}) {
  const mono = (value: string) => (
    <code className="select-all break-all font-mono text-xs">{value}</code>
  )
  const rows: [string, React.ReactNode][] = [
    ['Result', <ResultBadge key="result" status={entry.status} />],
    ['Status code', entry.status],
    ['Who', entry.actor_email || ACTOR_META[entry.actor_type].label],
    ['Signed in as', ACTOR_META[entry.actor_type].label],
    ['Venue', entry.venue_name],
    ['Acted on', entry.target_type],
    ['Its ID', entry.target_id && mono(entry.target_id)],
    ['IP address', entry.ip && mono(entry.ip)],
    ['Device', entry.user_agent],
    ['Request', mono(`${entry.method} ${entry.path}`)],
    ['Request ID', entry.request_id && mono(entry.request_id)],
  ]
  const userId =
    entry.actor_user_id ?? (entry.target_type === 'user' ? entry.target_id : undefined)

  return (
    <>
      <SheetHeader className="border-b px-6 py-5 text-left">
        <SheetTitle className="font-display">{entry.action}</SheetTitle>
        <SheetDescription>{formatWhen(entry.created_at)}</SheetDescription>
      </SheetHeader>
      <dl className="flex-1 divide-y overflow-y-auto px-6 text-sm">
        {rows
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label} className="flex items-start justify-between gap-6 py-3">
              <dt className="shrink-0 text-muted-foreground">{label}</dt>
              <dd className="min-w-0 break-words text-right font-medium">{value}</dd>
            </div>
          ))}
      </dl>
      <SheetFooter className="flex-row gap-2 border-t px-6 py-4 sm:justify-end">
        <Button variant="outline" onClick={onClose}>
          <X /> Close
        </Button>
        {source === 'platform' && userId && (
          <Button asChild>
            <Link to="/admin/users/$userId" params={{ userId }}>
              <ArrowRight /> Open user
            </Link>
          </Button>
        )}
      </SheetFooter>
    </>
  )
}
