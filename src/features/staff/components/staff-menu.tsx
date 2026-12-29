import { LogOut, MoreHorizontal, Pause, Pencil, Play, RotateCcw, Send, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { StaffActions } from '@/features/staff/hooks/use-staff-actions'
import type { Staff } from '@/features/staff/interfaces'
import { nameOf } from '@/features/staff/lib/staff'

/** The actions that apply to one person, for their row and their page. */
export function StaffMenu({
  staff: s,
  actions,
  onEdit,
}: {
  staff: Staff
  actions: StaffActions
  onEdit: (s: Staff) => void
}) {
  if (!actions.mayChange(s)) return null
  const me = actions.isMe(s)

  if (s.deleted_at) {
    return (
      <Button variant="outline" size="sm" disabled={actions.busy} onClick={() => actions.restore(s)}>
        <RotateCcw className="h-4 w-4" /> Restore
      </Button>
    )
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="icon" variant="ghost" aria-label={`Actions for ${nameOf(s)}`}>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => onEdit(s)}>
          <Pencil className="h-4 w-4" /> Edit name and roles
        </DropdownMenuItem>
        {!me && (
          <>
            {s.status === 'invited' && (
              <DropdownMenuItem onClick={() => actions.resendInvite(s)}>
                <Send className="h-4 w-4" /> Send invitation again
              </DropdownMenuItem>
            )}
            {s.status === 'active' && (
              <DropdownMenuItem onClick={() => actions.forceLogout(s)}>
                <LogOut className="h-4 w-4" /> Sign out everywhere
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            {s.status === 'disabled' ? (
              <DropdownMenuItem onClick={() => actions.activate(s)}>
                <Play className="h-4 w-4" /> Activate
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem onClick={() => actions.suspend(s)}>
                <Pause className="h-4 w-4" /> Suspend
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => actions.remove(s)}
            >
              <Trash2 className="h-4 w-4" /> Remove
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
