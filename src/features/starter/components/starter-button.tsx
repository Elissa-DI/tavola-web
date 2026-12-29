import { Sparkles } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import type { StarterKind } from '../interfaces'
import { STARTER_COPY } from '../lib/copy'
import { StarterDialog } from './starter-dialog'

interface StarterButtonProps {
  kind: StarterKind
  /** Rows the list has now. Undefined while unknown (loading or failed). */
  count: number | undefined
  className?: string
}

/**
 * Fills an empty list with suggestions. Show it to anyone who may create the
 * rows. It stays visible but inert once the list has rows; `aria-disabled`
 * (rather than `disabled`) keeps it focusable, so everyone can read why.
 */
export function StarterButton({ kind, count, className }: StarterButtonProps) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [tipOpen, setTipOpen] = useState(false)
  const copy = STARTER_COPY[kind]
  const blocked = count !== 0

  return (
    <>
      <TooltipProvider delayDuration={200}>
        <Tooltip open={tipOpen} onOpenChange={setTipOpen}>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="outline"
              aria-disabled={blocked}
              className={cn(
                blocked && 'cursor-not-allowed opacity-50 hover:bg-background hover:text-foreground',
                className,
              )}
              onClick={(e) => {
                if (!blocked) {
                  setTipOpen(false)
                  setDialogOpen(true)
                  return
                }
                // Radix closes tooltips on click; a tap on a phone must open it.
                e.preventDefault()
                setTipOpen(true)
              }}
            >
              <Sparkles /> Use suggestions
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="max-w-64 text-balance">
            {copy.does}{' '}
            {blocked &&
              (count === undefined
                ? 'Available once the list has loaded.'
                : `Only for an empty list: you already have ${count} ${count === 1 ? copy.one : copy.many}.`)}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <StarterDialog kind={kind} open={dialogOpen} onOpenChange={setDialogOpen} />
    </>
  )
}
