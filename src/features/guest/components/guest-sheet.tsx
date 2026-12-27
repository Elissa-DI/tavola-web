import { type ReactNode, useRef } from 'react'
import { Close, Content } from '@radix-ui/react-dialog'
import { X } from 'lucide-react'

import { Sheet, SheetOverlay, SheetPortal } from '@/components/ui/sheet'

interface GuestSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Must include a SheetTitle and a SheetDescription. */
  children: ReactNode
}

/**
 * The guest pages' bottom sheet. Built on the shared Sheet's Radix parts rather
 * than SheetContent because guests need a 44px close target and a panel that
 * scrolls beneath it. Radix traps focus and closes on Escape.
 */
export function GuestSheet({ open, onOpenChange, children }: GuestSheetProps) {
  const opener = useRef<Element | null>(null)
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetPortal>
        <SheetOverlay />
        <Content
          onOpenAutoFocus={() => {
            opener.current = document.activeElement
          }}
          onCloseAutoFocus={(event) => {
            // Radix only restores focus to a <SheetTrigger>; these sheets have none.
            event.preventDefault()
            if (opener.current instanceof HTMLElement) {
              opener.current.focus({ preventScroll: true })
            }
          }}
          className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl border border-b-0 border-border bg-background shadow-lg outline-none duration-300 supports-[height:1dvh]:max-h-[88dvh] motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=open]:animate-in motion-safe:data-[state=closed]:slide-out-to-bottom motion-safe:data-[state=open]:slide-in-from-bottom md:bottom-6 md:rounded-2xl md:border-b"
        >
          {children}
          <Close className="absolute right-2 top-2 flex size-11 items-center justify-center rounded-full bg-background text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
            <X className="size-5" aria-hidden="true" />
            <span className="sr-only">Close</span>
          </Close>
        </Content>
      </SheetPortal>
    </Sheet>
  )
}
