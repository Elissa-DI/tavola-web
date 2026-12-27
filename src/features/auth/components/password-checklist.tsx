import { Check, X } from 'lucide-react'

import { cn } from '@/lib/utils'
import { PASSWORD_RULES } from '@/features/auth/schemas/auth.schema'

/**
 * Live password-policy checklist. Rendered next to a new-password field; each
 * rule flips to satisfied as the user types. aria-live announces progress for
 * screen readers.
 */
export function PasswordChecklist({ value }: { value: string }) {
  return (
    <ul className="grid gap-1.5 text-xs" aria-live="polite">
      {PASSWORD_RULES.map((rule) => {
        const ok = rule.test(value)
        return (
          <li
            key={rule.id}
            className={cn(
              'flex items-center gap-2',
              ok ? 'text-primary' : 'text-muted-foreground',
            )}
          >
            <span
              className={cn(
                'flex h-4 w-4 shrink-0 items-center justify-center rounded-full border',
                ok
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-muted-foreground/40',
              )}
            >
              {ok ? (
                <Check className="h-2.5 w-2.5" />
              ) : (
                <X className="h-2.5 w-2.5 opacity-50" />
              )}
            </span>
            <span>
              <span className="sr-only">
                {ok ? 'Satisfied: ' : 'Not yet met: '}
              </span>
              {rule.label}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
