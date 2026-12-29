import { Link } from '@tanstack/react-router'
import { CalendarClock, Sparkles } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useShiftManagement } from '@/features/shifts/hooks/use-shift-management'

/** Shown instead of the roster when the plan or the venue leaves shifts out. */
export function ShiftsGate({ notInPlan }: { notInPlan: boolean }) {
  const { canSwitch: canTurnOn, change, pending } = useShiftManagement()

  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-4 py-20 text-center">
        <div className="rounded-full bg-primary/10 p-5 text-primary">
          <CalendarClock className="h-8 w-8" />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">
            {notInPlan ? 'Shift management isn’t in your plan' : 'Shift management is turned off'}
          </h2>
          <p className="max-w-md text-sm text-muted-foreground">
            {notInPlan
              ? 'Your current plan doesn’t include a weekly roster and automatic on and off shift.'
              : canTurnOn
                ? 'Turn it on to plan the week and let people go on and off shift by themselves. Until then everyone uses their own on shift switch.'
                : 'Ask someone who manages this venue’s features to turn it on.'}
          </p>
        </div>
        {notInPlan ? (
          <Button asChild>
            <Link to="/subscription">
              <Sparkles className="h-4 w-4" />
              See your plan
            </Link>
          </Button>
        ) : (
          canTurnOn && (
            <Button onClick={() => void change(true)} disabled={pending}>
              <Sparkles className="h-4 w-4" />
              {pending ? 'Turning on…' : 'Turn on shift management'}
            </Button>
          )
        )}
      </CardContent>
    </Card>
  )
}
