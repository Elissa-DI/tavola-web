import { useEffect, useState } from 'react'
import { Gift, Sparkles, TicketCheck } from 'lucide-react'
import { toast } from 'sonner'

import { getApiErrorMessage } from '@/lib/api-error'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

import {
  useGuest,
  useGuestRewards,
  usePrograms,
  useRedeemPoints,
} from '@/features/loyalty/hooks/use-loyalty'
import { formatCents, formatDate, stageMeta } from '@/features/loyalty/format'

export function GuestDetailSheet({
  guestId,
  open,
  onOpenChange,
  canManage,
  currency,
}: {
  guestId: string | undefined
  open: boolean
  onOpenChange: (o: boolean) => void
  canManage: boolean
  currency: string
}) {
  const { data: guest, isLoading } = useGuest(open ? guestId : undefined)
  const { data: rewards, isLoading: rewardsLoading } = useGuestRewards(
    open ? guestId : undefined,
  )
  const { data: programs } = usePrograms(open)
  const redeem = useRedeemPoints()

  const pointPrograms = (programs ?? []).filter((p) => p.type === 'points')
  const [programId, setProgramId] = useState('')

  useEffect(() => {
    if (open) setProgramId('')
  }, [open, guestId])

  const doRedeem = () => {
    if (!guestId || !programId) return
    redeem.mutate(
      { id: guestId, programId },
      {
        onSuccess: (res) =>
          toast.success(
            res.code ? `Redeemed — code ${res.code}` : 'Points redeemed',
          ),
        onError: (err) => toast.error(getApiErrorMessage(err, 'Could not redeem')),
      },
    )
  }

  const m = guest ? stageMeta(guest.stage) : null

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        {isLoading || !guest ? (
          <div className="space-y-4">
            <Skeleton className="h-7 w-40" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        ) : (
          <>
            <SheetHeader>
              <div className="flex items-center justify-between gap-2 pr-6">
                <SheetTitle className="font-display">{guest.name || 'Guest'}</SheetTitle>
                {m && (
                  <Badge variant="outline" className={cn('border-transparent', m.accent)}>
                    {m.label}
                  </Badge>
                )}
              </div>
              <SheetDescription>{guest.email || guest.phone || 'No contact on file'}</SheetDescription>
            </SheetHeader>

            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <Stat label="Visits" value={guest.visit_count} />
              <Stat label="Spent" value={formatCents(guest.total_spent_cents, currency)} />
              <Stat
                label="Points"
                value={
                  <span className="inline-flex items-center gap-1">
                    <Gift className="h-4 w-4 text-primary" />
                    {guest.points_balance}
                  </span>
                }
              />
            </div>

            {canManage && pointPrograms.length > 0 && (
              <div className="mt-4 space-y-2 rounded-md border border-border p-3">
                <p className="flex items-center gap-1.5 text-sm font-medium">
                  <TicketCheck className="h-4 w-4" />
                  Redeem points
                </p>
                <div className="flex gap-2">
                  <Select value={programId} onValueChange={setProgramId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a program" />
                    </SelectTrigger>
                    <SelectContent>
                      {pointPrograms.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button onClick={doRedeem} disabled={!programId || redeem.isPending}>
                    {redeem.isPending ? 'Redeeming…' : 'Redeem'}
                  </Button>
                </div>
              </div>
            )}

            <Separator className="my-4" />

            <h3 className="mb-2 flex items-center gap-1.5 text-sm font-medium">
              <Sparkles className="h-4 w-4" />
              Rewards ledger
            </h3>
            {rewardsLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : (rewards ?? []).length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No reward activity yet.
              </p>
            ) : (
              <div className="space-y-1.5">
                {(rewards ?? []).map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm"
                  >
                    <div className="min-w-0">
                      <div className="font-medium capitalize">{r.kind.replace(/_/g, ' ')}</div>
                      {r.description && (
                        <div className="truncate text-xs text-muted-foreground">
                          {r.description}
                        </div>
                      )}
                      <div className="text-xs text-muted-foreground">{formatDate(r.created_at)}</div>
                    </div>
                    {r.points_delta !== 0 && (
                      <span
                        className={cn(
                          'tabular-nums font-medium',
                          r.points_delta > 0
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-destructive',
                        )}
                      >
                        {r.points_delta > 0 ? '+' : ''}
                        {r.points_delta}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-md border border-border p-3">
      <div className="text-lg font-semibold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  )
}
