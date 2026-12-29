import { Users } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { getApiErrorMessage } from '@/lib/api-error'
import { useStationStaffOptions } from '../hooks/use-stations'
import type { StationKind } from '../interfaces'

const FALLBACK: Record<StationKind, string> = {
  kitchen: 'Nobody picked: everyone with the Kitchen role gets its tickets.',
  bar: 'Nobody picked: everyone with the Bar role gets its tickets.',
  other: 'Nobody picked: owners and managers get its tickets.',
}

interface StaffPickerProps {
  kind: StationKind
  value: string[]
  onChange: (ids: string[]) => void
}

/** Who works at a station, and so who is told about its new tickets. */
export function StaffPicker({ kind, value, onChange }: StaffPickerProps) {
  const query = useStationStaffOptions(true)
  const people = query.data ?? []
  const picked = people.filter((p) => value.includes(p.id)).length

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">Who works here</legend>
      <p className="text-sm text-muted-foreground">
        {picked === 0 ? FALLBACK[kind] : `Only ${picked === 1 ? 'this person gets' : `these ${picked} people get`} its tickets.`}
      </p>
      {query.isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
        </div>
      ) : query.isError ? (
        <div className="flex items-center justify-between gap-3 rounded-md border p-3 text-sm text-muted-foreground">
          {getApiErrorMessage(query.error, 'Could not load your staff')}
          <Button type="button" size="sm" variant="outline" onClick={() => void query.refetch()}>
            Try again
          </Button>
        </div>
      ) : people.length === 0 ? (
        <p className="flex items-center gap-2 rounded-md border p-3 text-sm text-muted-foreground">
          <Users className="size-4 shrink-0" />
          Invite people with the Kitchen or Bar role from Staff, then pick them here.
        </p>
      ) : (
        <ul className="max-h-52 divide-y overflow-y-auto rounded-md border">
          {people.map((p) => (
            <li key={p.id}>
              <Label
                htmlFor={`staff-${p.id}`}
                className="flex min-h-11 cursor-pointer items-center gap-3 px-3 py-2 font-normal hover:bg-muted/60"
              >
                <Checkbox
                  id={`staff-${p.id}`}
                  checked={value.includes(p.id)}
                  onCheckedChange={(on) =>
                    onChange(on ? [...value, p.id] : value.filter((id) => id !== p.id))
                  }
                />
                <span className="min-w-0 flex-1 break-words">{p.name}</span>
                <span className="text-right text-xs text-muted-foreground">{p.roles.join(', ')}</span>
              </Label>
            </li>
          ))}
        </ul>
      )}
    </fieldset>
  )
}
