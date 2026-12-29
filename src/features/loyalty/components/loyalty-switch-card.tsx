import { Power, Sparkles } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useLoyaltySwitch } from '../hooks/use-loyalty-switch'

/** The way out, for people who may switch features. */
export function LoyaltySwitchCard() {
  const { canSwitch, change, pending } = useLoyaltySwitch()
  if (!canSwitch) return null
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="h-4 w-4 text-primary" /> Loyalty is on
        </CardTitle>
        <CardDescription>
          Turn it off and guests stop earning points. Your programs, promotions and guests are kept.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button variant="destructive" disabled={pending} onClick={() => void change(false)}>
          <Power className="h-4 w-4" />
          {pending ? 'Turning off…' : 'Turn off loyalty'}
        </Button>
      </CardContent>
    </Card>
  )
}
