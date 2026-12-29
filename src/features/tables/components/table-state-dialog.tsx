import { useEffect, useState } from 'react'
import { toast } from 'sonner'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { getApiErrorMessage } from '@/lib/api-error'
import { useSetTableState } from '../hooks/use-tables'
import { TABLE_STATES, type Table, type TableState } from '../interfaces'
import { STATE_META } from '../lib/table-state'

interface TableStateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  table: Table | null
}

/** Short modal form to move a space through its service state machine. */
export function TableStateDialog({ open, onOpenChange, table }: TableStateDialogProps) {
  const setState = useSetTableState()
  const [state, setState_] = useState<TableState>('available')
  const [heldUntil, setHeldUntil] = useState('')

  useEffect(() => {
    if (!open || !table) return
    setState_(table.state)
    setHeldUntil(
      table.held_until ? new Date(table.held_until).toISOString().slice(0, 16) : '',
    )
  }, [open, table])

  const submit = async () => {
    if (!table) return
    try {
      await setState.mutateAsync({
        id: table.id,
        body: {
          state,
          held_until:
            state === 'booked' && heldUntil
              ? new Date(heldUntil).toISOString()
              : null,
        },
      })
      toast.success(`${table.label} is now ${STATE_META[state].label.toLowerCase()}`)
      onOpenChange(false)
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not update the state'))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Set state{table ? ` · ${table.label}` : ''}</DialogTitle>
          <DialogDescription>
            Controls availability and service status for this space.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="table-state">State</Label>
            <Select value={state} onValueChange={(v) => setState_(v as TableState)}>
              <SelectTrigger id="table-state">
                <SelectValue placeholder="Choose a state" />
              </SelectTrigger>
              <SelectContent>
                {TABLE_STATES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {STATE_META[s].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {state === 'booked' && (
            <div className="space-y-2">
              <Label htmlFor="held-until">Hold until</Label>
              <Input
                id="held-until"
                type="datetime-local"
                value={heldUntil}
                onChange={(e) => setHeldUntil(e.target.value)}
              />
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={setState.isPending}>
            Update state
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
