import { Eye, EyeOff, Lock, type LucideIcon } from 'lucide-react'
import { forwardRef, useState } from 'react'

import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

type InputProps = React.ComponentProps<typeof Input>

/** A tall input with a leading icon that lights up while the field is in use. */
export const IconInput = forwardRef<
  HTMLInputElement,
  InputProps & { icon: LucideIcon; trailing?: React.ReactNode }
>(function IconInput({ icon: Icon, trailing, className, ...props }, ref) {
  return (
    <div className="group relative">
      <Icon
        aria-hidden
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary group-has-[[aria-invalid=true]]:text-destructive"
      />
      <Input ref={ref} className={cn('h-12 pl-10', className)} {...props} />
      {trailing}
    </div>
  )
})

/** Password field with a show/hide button. */
export const PasswordInput = forwardRef<HTMLInputElement, Omit<InputProps, 'type'>>(
  function PasswordInput({ className, disabled, ...props }, ref) {
    const [shown, setShown] = useState(false)
    const Icon = shown ? EyeOff : Eye
    return (
      <IconInput
        ref={ref}
        icon={Lock}
        type={shown ? 'text' : 'password'}
        disabled={disabled}
        autoCapitalize="none"
        spellCheck={false}
        className={cn('pr-12', className)}
        trailing={
          <button
            type="button"
            disabled={disabled}
            aria-label={shown ? 'Hide password' : 'Show password'}
            title={shown ? 'Hide password' : 'Show password'}
            onClick={() => setShown((s) => !s)}
            className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
          >
            <Icon className="h-4 w-4" />
          </button>
        }
        {...props}
      />
    )
  },
)
