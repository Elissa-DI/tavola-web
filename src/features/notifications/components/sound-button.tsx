import { Play, Volume2, VolumeX } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Switch } from '@/components/ui/switch'
import {
  previewSound,
  setAlertsEnabled,
  SOUND_LIST,
  useAlertSounds,
} from '@/features/notifications/lib/alert-sounds'

/** Header control for alert sounds on this device. */
export function SoundButton() {
  const { enabled, blocked } = useAlertSounds()

  if (enabled && blocked) {
    return (
      <Button size="sm" onClick={() => void previewSound('update')}>
        <VolumeX className="h-4 w-4" />
        Turn on sound
      </Button>
    )
  }

  const Icon = enabled ? Volume2 : VolumeX
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={enabled ? 'Alert sounds, on' : 'Alert sounds, off'}
        >
          <Icon className={enabled ? 'h-5 w-5' : 'h-5 w-5 text-destructive'} />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-0">
        <div className="flex items-center justify-between gap-4 border-b px-4 py-3">
          <div>
            <Label htmlFor="alert-sounds" className="text-sm font-semibold">
              Alert sounds
            </Label>
            <p className="text-xs text-muted-foreground">On this device only</p>
          </div>
          <Switch id="alert-sounds" checked={enabled} onCheckedChange={setAlertsEnabled} />
        </div>
        <ul className="p-2">
          {SOUND_LIST.map(({ sound, name, hint }) => (
            <li key={sound}>
              <button
                type="button"
                onClick={() => void previewSound(sound)}
                aria-label={`Play ${name}`}
                className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left transition-colors hover:bg-muted"
              >
                <Play className="h-4 w-4 shrink-0 text-primary" />
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{name}</span>
                <span className="text-xs text-muted-foreground">{hint}</span>
              </button>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  )
}
