import { Ellipsis, type LucideIcon } from 'lucide-react'
import { Fragment } from 'react'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export interface MenuAction {
  label: string
  icon: LucideIcon
  onSelect: () => void
  destructive?: boolean
}

/** Everything one can do to a row or a page. Destructive actions come last. */
export function ActionsMenu({
  label,
  actions,
  compact = false,
  disabled,
}: {
  label: string
  actions: MenuAction[]
  compact?: boolean
  disabled?: boolean
}) {
  const firstDestructive = actions.findIndex((a) => a.destructive)
  return (
    // Not modal: the menu must not lock the page under the dialog it opens.
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        {compact ? (
          <Button size="icon" variant="ghost" aria-label={label} title="Actions" disabled={disabled}>
            <Ellipsis />
          </Button>
        ) : (
          <Button variant="outline" aria-label={label} disabled={disabled}>
            <Ellipsis /> Actions
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {actions.map((action, i) => (
          <Fragment key={action.label}>
            {i > 0 && i === firstDestructive && <DropdownMenuSeparator />}
            <DropdownMenuItem
              className={action.destructive ? 'text-destructive focus:text-destructive' : undefined}
              onSelect={action.onSelect}
            >
              <action.icon className="h-4 w-4" /> {action.label}
            </DropdownMenuItem>
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
