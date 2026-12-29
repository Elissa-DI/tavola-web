import { useMemo, useState } from 'react'
import { CalendarClock, Check, Globe, Power, Save } from 'lucide-react'
import { toast } from 'sonner'

import { getApiErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useShiftManagement } from '@/features/shifts/hooks/use-shift-management'
import { useSaveTimezone } from '@/features/shifts/hooks/use-shifts'
import { venueTime } from '@/features/shifts/lib/time'

export function ShiftSettings({ timezone, canManage }: { timezone: string; canManage: boolean }) {
  const save = useSaveTimezone()
  const management = useShiftManagement()
  const [open, setOpen] = useState(false)
  const [picked, setPicked] = useState(timezone)
  const zones = useMemo(
    () => [...new Set([timezone, ...Intl.supportedValuesOf('timeZone')])].sort(),
    [timezone],
  )

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Globe className="h-4 w-4 text-primary" /> Venue timezone
          </CardTitle>
          <CardDescription>
            Shift times are read on this clock. Changing it moves every shift, so check the roster
            afterwards.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={open}
                aria-label="Timezone"
                disabled={!canManage}
                className="h-10 justify-between sm:w-80"
              >
                {picked.replace(/_/g, ' ')}
                <span className="text-muted-foreground">
                  {venueTime(new Date().toISOString(), picked)}
                </span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="start">
              <Command>
                <CommandInput placeholder="Search, e.g. Kigali" />
                <CommandList>
                  <CommandEmpty>No timezone matches.</CommandEmpty>
                  <CommandGroup>
                    {zones.map((zone) => (
                      <CommandItem
                        key={zone}
                        value={zone.replace(/[_/]/g, ' ')}
                        onSelect={() => {
                          setPicked(zone)
                          setOpen(false)
                        }}
                      >
                        <Check className={cn('h-4 w-4', zone !== picked && 'opacity-0')} />
                        {zone.replace(/_/g, ' ')}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
          {canManage && (
            <Button
              disabled={picked === timezone || save.isPending}
              onClick={() =>
                save.mutate(picked, {
                  onSuccess: () => toast.success('Timezone saved'),
                  onError: (err) =>
                    toast.error(getApiErrorMessage(err, 'Could not save the timezone')),
                })
              }
            >
              <Save className="h-4 w-4" /> {save.isPending ? 'Saving…' : 'Save timezone'}
            </Button>
          )}
        </CardContent>
      </Card>
      {management.canSwitch && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarClock className="h-4 w-4 text-primary" /> Shift management is on
            </CardTitle>
            <CardDescription>
              Turn it off and everyone goes back to their own on shift switch. Your shifts and
              roster are kept.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="destructive"
              disabled={management.pending}
              onClick={() => void management.change(false)}
            >
              <Power className="h-4 w-4" />
              {management.pending ? 'Turning off…' : 'Turn off shift management'}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
