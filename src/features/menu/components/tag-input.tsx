import { Plus, X } from 'lucide-react'
import { forwardRef, useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import type { MenuTag } from '@/lib/menu-tags'

interface TagInputProps extends Omit<React.ComponentProps<typeof Input>, 'value' | 'onChange'> {
  value: string[]
  onChange: (tags: string[]) => void
  /** Common tags offered as one-click chips. */
  suggestions: string[]
  /** Gives a tag its icon and folds spelling variants together. */
  read: (raw: string) => MenuTag
}

/** Type a tag and press Enter or comma, or pick a common one. */
export const TagInput = forwardRef<HTMLInputElement, TagInputProps>(
  ({ value, onChange, suggestions, read, ...props }, ref) => {
    const [text, setText] = useState('')
    const keys = new Set(value.map((tag) => read(tag).key))

    const add = (raw: string) => {
      const next = [...value]
      const seen = new Set(keys)
      for (const part of raw.split(',')) {
        const tag = part.trim()
        const { key } = read(tag)
        if (!key || seen.has(key)) continue
        seen.add(key)
        next.push(tag)
      }
      setText('')
      if (next.length !== value.length) onChange(next)
    }

    const open = suggestions.filter((tag) => !keys.has(read(tag).key))

    return (
      <div className="space-y-2">
        <Input
          ref={ref}
          {...props}
          value={text}
          onChange={(e) =>
            e.target.value.includes(',') ? add(e.target.value) : setText(e.target.value)
          }
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              add(text)
            } else if (e.key === 'Backspace' && !text && value.length > 0) {
              onChange(value.slice(0, -1))
            }
          }}
          onBlur={() => add(text)}
        />
        {value.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Selected">
            {value.map((tag) => {
              const { label, icon: Icon } = read(tag)
              return (
                <li key={tag}>
                  <Badge variant="secondary" className="gap-1 pr-1 font-normal">
                    <Icon className="h-3 w-3" /> {label}
                    <button
                      type="button"
                      aria-label={`Remove ${label}`}
                      onClick={() => onChange(value.filter((t) => t !== tag))}
                      className="rounded-sm p-0.5 hover:bg-foreground/10 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                </li>
              )
            })}
          </ul>
        )}
        {open.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {open.map((tag) => (
              <button
                key={tag}
                type="button"
                // Keep focus in the box, or its blur handler would run first.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => add(tag)}
                className="inline-flex items-center gap-1 rounded-md border border-dashed px-2 py-0.5 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Plus className="h-3 w-3" /> {tag}
              </button>
            ))}
          </div>
        )}
      </div>
    )
  },
)
TagInput.displayName = 'TagInput'
