import { Lock, X } from 'lucide-react'
import { useState } from 'react'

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useLockUser } from '@/features/platform/hooks/use-console'
import type { PlatformUser } from '@/features/platform/interfaces/console'
import { run } from '@/features/platform/lib/run'
import { userName } from '@/features/platform/lib/users'

const DURATIONS = [
  { minutes: 15, label: '15 minutes' },
  { minutes: 60, label: '1 hour' },
  { minutes: 24 * 60, label: '1 day' },
  { minutes: 7 * 24 * 60, label: '7 days' },
  { minutes: 30 * 24 * 60, label: '30 days' },
  { minutes: 365 * 24 * 60, label: '1 year' },
]

export function LockUserDialog({
  user,
  open,
  onOpenChange,
}: {
  user: PlatformUser
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const lock = useLockUser(user.id)
  const [minutes, setMinutes] = useState(60)
  const label = DURATIONS.find((d) => d.minutes === minutes)?.label

  const submit = async () => {
    const ok = await run(
      lock.mutateAsync(minutes),
      `${userName(user)} is locked for ${label}`,
      'Could not lock this user',
    )
    if (ok) onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Lock {userName(user)}?</DialogTitle>
          <DialogDescription>
            They are signed out everywhere now and cannot sign in until the time is up.
            Setting a new password does not lift the lock.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="lock-duration">Lock for</Label>
          <Select value={String(minutes)} onValueChange={(v) => setMinutes(Number(v))}>
            <SelectTrigger id="lock-duration">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DURATIONS.map((d) => (
                <SelectItem key={d.minutes} value={String(d.minutes)}>
                  {d.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            <X /> Cancel
          </Button>
          <Button variant="destructive" disabled={lock.isPending} onClick={() => void submit()}>
            <Lock /> {lock.isPending ? 'Locking…' : 'Lock user'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
