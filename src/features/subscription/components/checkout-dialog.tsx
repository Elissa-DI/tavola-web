import { useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Check,
  CircleCheck,
  CreditCard,
  FlaskConical,
  Lock,
  Minus,
  Smartphone,
  TriangleAlert,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { subscriptionService } from '@/features/subscription/api/subscription.service'
import { CYCLE_LABEL, longDate, money, quotaLabel } from '@/features/subscription/format'
import {
  useCheckout,
  useConfirmPayment,
  usePlanQuote,
  useScheduleChange,
} from '@/features/subscription/hooks/use-subscription'
import type {
  CheckoutMethod,
  PlanChoice,
  PlanQuote,
  SubscriptionPayment,
} from '@/features/subscription/interfaces'
import { getApiErrorMessage, statusOf } from '@/lib/api-error'
import { queryKeys } from '@/lib/query-keys'
import { cn } from '@/lib/utils'

type Step = 'review' | 'method' | 'confirm' | 'done'

const METHODS = {
  mobile_money: { label: 'Mobile money', icon: Smartphone },
  card: { label: 'Card', icon: CreditCard },
} as const

/** randomUUID is missing on plain-http addresses such as a phone on the LAN. */
const newKey = () =>
  crypto.randomUUID?.() ??
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join(
    '',
  )

/** Choose, see what changes, pay (or schedule), done. Mounted per choice. */
export function CheckoutDialog({
  choice,
  testMode,
  onClose,
}: {
  choice: PlanChoice | null
  testMode: boolean
  onClose: () => void
}) {
  // Keep the last choice while the dialog animates out.
  const last = useRef(choice)
  if (choice) last.current = choice
  const [busy, setBusy] = useState(false)

  return (
    <Dialog open={choice !== null} onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent className="max-h-[92svh] overflow-y-auto sm:max-w-lg">
        {last.current && (
          <Checkout
            key={`${last.current.package_key}:${last.current.billing_cycle}`}
            choice={last.current}
            open={choice !== null}
            testMode={testMode}
            onClose={onClose}
            onBusy={setBusy}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function Checkout({
  choice,
  open,
  testMode,
  onClose,
  onBusy,
}: {
  choice: PlanChoice
  open: boolean
  testMode: boolean
  onClose: () => void
  onBusy: (busy: boolean) => void
}) {
  const quoteQuery = usePlanQuote(open ? choice : null)
  const checkout = useCheckout()
  const confirmPayment = useConfirmPayment()
  const schedule = useScheduleChange()
  const queryClient = useQueryClient()

  const [step, setStep] = useState<Step>('review')
  const [payment, setPayment] = useState<SubscriptionPayment | null>(null)
  const [method, setMethod] = useState<CheckoutMethod>('mobile_money')
  const [decline, setDecline] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  // One key per attempt, so pressing twice can never start two payments.
  const key = useRef(newKey())

  const quote = quoteQuery.data
  const busy = checkout.isPending || confirmPayment.isPending || schedule.isPending
  useEffect(() => onBusy(busy), [busy, onBusy])

  const startOver = (message: string) => {
    key.current = newKey()
    setPayment(null)
    setStep('review')
    setNotice(message)
    void quoteQuery.refetch()
  }

  const begin = async () => {
    setNotice(null)
    try {
      setPayment(
        await checkout.mutateAsync({ ...choice, idempotency_key: key.current }),
      )
      setStep('method')
    } catch (err) {
      startOver(getApiErrorMessage(err, 'Could not start the payment'))
    }
  }

  const planDowngrade = async () => {
    setNotice(null)
    try {
      await schedule.mutateAsync(choice)
      setStep('done')
    } catch (err) {
      startOver(getApiErrorMessage(err, 'Could not schedule this change'))
    }
  }

  const pay = async () => {
    if (!payment) return
    setNotice(null)
    try {
      setPayment(
        await confirmPayment.mutateAsync({
          id: payment.id,
          method,
          simulate: testMode ? (decline ? 'decline' : 'approve') : undefined,
        }),
      )
      setStep('done')
    } catch (err) {
      const message = getApiErrorMessage(err, 'The payment did not go through')
      if (statusOf(err) === 409) {
        startOver(message)
        return
      }
      // A refused payment is closed; one without an answer can be checked again.
      const latest = await queryClient
        .fetchQuery({
          queryKey: queryKeys.billing.payments,
          queryFn: () => subscriptionService.payments(),
          staleTime: 0,
        })
        .then((all) => all.find((p) => p.id === payment.id))
        .catch(() => undefined)
      if (latest?.status === 'succeeded') {
        setPayment(latest)
        setStep('done')
      } else if (latest?.status === 'failed') {
        startOver(`${message}. Nothing was charged.`)
      } else {
        setNotice(message)
      }
    }
  }

  if (step === 'done' && quote) {
    return <Done quote={quote} payment={payment} onClose={onClose} />
  }

  const title =
    step === 'review'
      ? 'Review your change'
      : step === 'method'
        ? 'How do you want to pay?'
        : 'Confirm your payment'

  return (
    <>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>
          {quote
            ? `${quote.package.name}, billed ${CYCLE_LABEL[quote.billing_cycle].toLowerCase()}`
            : 'Working out the price'}
        </DialogDescription>
      </DialogHeader>

      {testMode && step !== 'review' && (
        <p className="flex items-start gap-2 rounded-lg bg-champagne px-3 py-2.5 text-sm text-champagne-foreground">
          <FlaskConical className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          Test payment. No money moves and no card or phone number is asked for.
        </p>
      )}
      {notice && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
        >
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> {notice}
        </p>
      )}

      {quoteQuery.isError ? (
        <div className="space-y-4 py-2">
          <p className="text-sm text-destructive">
            {getApiErrorMessage(quoteQuery.error, 'Could not price this plan.')}
          </p>
          <Button variant="outline" onClick={() => void quoteQuery.refetch()}>
            Try again
          </Button>
        </div>
      ) : !quote ? (
        <div className="space-y-3">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : step === 'review' ? (
        <Review
          quote={quote}
          busy={busy || quoteQuery.isFetching}
          onCancel={onClose}
          onNext={() => void (quote.kind === 'downgrade' ? planDowngrade() : begin())}
        />
      ) : step === 'method' ? (
        <>
          <div role="radiogroup" aria-label="Payment method" className="grid grid-cols-2 gap-3">
            {(Object.keys(METHODS) as CheckoutMethod[]).map((id) => {
              const { label, icon: Icon } = METHODS[id]
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={method === id}
                  onClick={() => setMethod(id)}
                  className={cn(
                    'flex flex-col items-start gap-3 rounded-xl border p-4 text-left text-sm font-medium outline-none transition-colors hover:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring',
                    method === id && 'border-primary bg-primary/5 ring-1 ring-primary',
                  )}
                >
                  <Icon className="h-5 w-5 text-primary" /> {label}
                </button>
              )
            })}
          </div>
          {testMode && <TestInstrument method={method} />}
          {testMode && (
            <div className="flex items-center justify-between gap-4 rounded-lg border p-3">
              <Label htmlFor="simulate-decline" className="space-y-0.5 leading-normal">
                <span className="block">Pretend the payment is declined</span>
                <span className="block text-xs font-normal text-muted-foreground">
                  See what happens when it fails.
                </span>
              </Label>
              <Switch id="simulate-decline" checked={decline} onCheckedChange={setDecline} />
            </div>
          )}
          <DialogFooter className='gap-2 sm:gap-0'>
            <Button variant="outline" onClick={() => setStep('review')}>
              <ArrowLeft /> Back
            </Button>
            <Button onClick={() => setStep('confirm')}>
              Continue <ArrowRight />
            </Button>
          </DialogFooter>
        </>
      ) : (
        payment && (
          <>
            <dl className="space-y-2.5 rounded-xl border p-4 text-sm">
              <Line label="Plan" value={`${payment.package_name}, ${payment.billing_cycle}`} />
              <Line
                label="Covers"
                value={`${longDate(payment.period_start)} to ${longDate(payment.period_end)}`}
              />
              <Line label="Pay with" value={METHODS[method].label} />
              <Line
                label="You pay"
                value={money(payment.amount_cents, payment.currency)}
                strong
              />
            </dl>
            <DialogFooter className='gap-2 sm:gap-0'>
              <Button variant="outline" disabled={busy} onClick={() => setStep('method')}>
                <ArrowLeft /> Back
              </Button>
              <Button disabled={busy} onClick={() => void pay()}>
                <Lock />
                {confirmPayment.isPending
                  ? 'Paying…'
                  : `Pay ${money(payment.amount_cents, payment.currency)}${testMode ? ' (test)' : ''}`}
              </Button>
            </DialogFooter>
          </>
        )
      )}
    </>
  )
}

function Review({
  quote,
  busy,
  onCancel,
  onNext,
}: {
  quote: PlanQuote
  busy: boolean
  onCancel: () => void
  onNext: () => void
}) {
  const { currency, kind } = quote
  const gained = quote.gained ?? []
  const lost = quote.lost ?? []
  const conflicts = quote.quota_conflicts ?? []
  const inUse = lost.filter((f) => f.in_use)
  const later = kind === 'downgrade'
  const tooEarly = Boolean(quote.renews_from)

  return (
    <>
      <dl className="space-y-2.5 rounded-xl border p-4 text-sm">
        <Line label="Price" value={money(quote.price_cents, currency)} />
        {quote.credit_cents > 0 && (
          <Line
            label="Unused days on your current plan"
            value={`− ${money(quote.credit_cents, currency)}`}
          />
        )}
        <Line label={later ? 'Starts' : 'From'} value={longDate(quote.period_start)} />
        {!later && <Line label="Paid until" value={longDate(quote.period_end)} />}
        <Line label="Due today" value={money(quote.amount_cents, currency)} strong />
      </dl>

      {tooEarly && (
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <CalendarClock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          You can renew this plan from {longDate(quote.renews_from)}.
        </p>
      )}
      {later && (
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <CalendarClock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          You keep your current plan until {longDate(quote.period_start)}. The new plan is paid for
          when it starts.
        </p>
      )}

      {(inUse.length > 0 || conflicts.length > 0) && (
        <div
          role="alert"
          className="space-y-1.5 rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
        >
          <p className="flex items-center gap-2 font-medium">
            <TriangleAlert className="h-4 w-4" aria-hidden /> You are using things this plan does not
            cover
          </p>
          <ul className="list-disc space-y-1 pl-6">
            {inUse.map((f) => (
              <li key={f.key}>{f.name} will be switched off. Its data is kept.</li>
            ))}
            {conflicts.map((c) => (
              <li key={c.key}>
                You have {c.used} {quotaLabel(c.key)}; the limit is {c.limit}.
              </li>
            ))}
          </ul>
        </div>
      )}

      {(gained.length > 0 || lost.length > 0) && (
        <div className="grid gap-4 text-sm sm:grid-cols-2">
          {gained.length > 0 && (
            <ChangeList title="You gain" icon="gain" names={gained.map((f) => f.name)} />
          )}
          {lost.length > 0 && (
            <ChangeList title="You lose" icon="lose" names={lost.map((f) => f.name)} />
          )}
        </div>
      )}

      <DialogFooter className='gap-2 sm:gap-0'>
        <Button variant="outline" disabled={busy} onClick={onCancel}>
          Keep things as they are
        </Button>
        <Button disabled={busy || tooEarly} onClick={onNext}>
          {later ? <CalendarClock /> : <ArrowRight />}
          {busy ? 'One moment…' : later ? 'Schedule this change' : 'Continue to payment'}
        </Button>
      </DialogFooter>
    </>
  )
}

function ChangeList({
  title,
  icon,
  names,
}: {
  title: string
  icon: 'gain' | 'lose'
  names: string[]
}) {
  const Icon = icon === 'gain' ? Check : Minus
  return (
    <div>
      <h3 className="mb-2 font-sans font-medium">{title}</h3>
      <ul className="space-y-1.5">
        {names.map((name) => (
          <li key={name} className="flex items-start gap-2">
            <Icon
              aria-hidden
              className={cn(
                'mt-0.5 h-4 w-4 shrink-0',
                icon === 'gain' ? 'text-primary' : 'text-muted-foreground',
              )}
            />
            {name}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** A picture of the card or phone prompt. There is nothing to type, on purpose. */
function TestInstrument({ method }: { method: CheckoutMethod }) {
  if (method === 'card') {
    return (
      <div
        aria-hidden
        className="mx-auto flex aspect-[1.586] w-full max-w-64 flex-col justify-between rounded-xl bg-primary p-4 text-primary-foreground dark:bg-secondary dark:text-secondary-foreground"
      >
        <div className="flex items-center justify-between text-xs font-medium">
          <span>Test card</span>
          <CreditCard className="h-5 w-5" />
        </div>
        <span className="font-mono tracking-widest">•••• •••• •••• TEST</span>
      </div>
    )
  }
  return (
    <div
      aria-hidden
      className="mx-auto w-full max-w-64 space-y-2 rounded-xl border-4 border-muted-foreground/30 bg-muted p-4 text-center text-sm"
    >
      <Smartphone className="mx-auto h-5 w-5 text-primary" />
      <p className="font-medium">Test prompt</p>
      <p className="text-xs text-muted-foreground">
        With a real provider, you approve the payment on your phone here.
      </p>
    </div>
  )
}

function Done({
  quote,
  payment,
  onClose,
}: {
  quote: PlanQuote
  payment: SubscriptionPayment | null
  onClose: () => void
}) {
  return (
    <div className="flex flex-col items-center gap-4 py-4 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary duration-300 animate-in zoom-in-50 motion-reduce:animate-none">
        <CircleCheck className="h-9 w-9" />
      </span>
      <DialogHeader className="space-y-1.5 sm:text-center">
        <DialogTitle className="text-center text-xl">
          {payment ? `You are on ${payment.package_name}` : 'Change scheduled'}
        </DialogTitle>
        <DialogDescription className="text-center">
          {payment
            ? `${money(payment.amount_cents, payment.currency)} paid${payment.is_test ? ' as a test' : ''}. Your plan runs until ${longDate(payment.period_end)}, and a receipt is on its way to the owners by email.`
            : `${quote.package.name} starts on ${longDate(quote.period_start)}. You can cancel this any time before then.`}
        </DialogDescription>
      </DialogHeader>
      <Button className="w-full sm:w-auto" onClick={onClose}>
        <Check /> Done
      </Button>
    </div>
  )
}

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={cn('flex justify-between gap-4', strong && 'border-t pt-2.5 text-base font-semibold')}>
      <dt className={cn(!strong && 'text-muted-foreground')}>{label}</dt>
      <dd className="text-right tabular-nums">{value}</dd>
    </div>
  )
}
