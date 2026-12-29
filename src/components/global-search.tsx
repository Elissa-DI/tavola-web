import { CornerDownLeft, type LucideIcon, Search, SearchX } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { useDebouncedValue } from '@/hooks/use-debounced-value'

export interface SearchResult {
  id: string
  title: string
  subtitle?: string
  icon: LucideIcon
  onSelect: () => void
}
export interface SearchGroup {
  heading: string
  results: SearchResult[]
}

/** Below this length only pages are searched, not records. */
export const MIN_SEARCH_LENGTH = 2

interface GlobalSearchProps {
  placeholder?: string
  /** Pages the user may open; matched as they type. */
  pages: SearchResult[]
  /**
   * Hook that searches records for the debounced text ('' while closed or too
   * short, so it must stay idle then). Must be the same hook on every render.
   */
  useRecords: (query: string) => { groups: SearchGroup[]; loading: boolean }
}

/** Header search (Ctrl/⌘ K): pages first, then records from the API. */
export function GlobalSearch({
  placeholder = 'Search pages and records…',
  pages,
  useRecords,
}: GlobalSearchProps) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const typed = text.trim()
  const debounced = useDebouncedValue(typed)
  const query = open && debounced.length >= MIN_SEARCH_LENGTH ? debounced : ''
  const { groups, loading } = useRecords(query)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const changeOpen = (next: boolean) => {
    setOpen(next)
    if (!next) setText('')
  }

  const needle = typed.toLowerCase()
  const shown: SearchGroup[] = [
    { heading: 'Pages', results: pages.filter((p) => p.title.toLowerCase().includes(needle)) },
    ...(query ? groups : []),
  ].filter((g) => g.results.length > 0)
  const pending = typed.length >= MIN_SEARCH_LENGTH && (loading || debounced !== typed)

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        aria-label="Search"
        className="h-9 justify-start gap-2 bg-card px-2.5 text-muted-foreground md:w-64"
      >
        <Search className="h-4 w-4" />
        <span className="hidden font-normal md:inline">Search…</span>
        <kbd className="ml-auto hidden rounded border bg-muted px-1.5 text-[10px] font-medium md:inline">
          Ctrl K
        </kbd>
      </Button>

      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogContent className="top-[12%] max-w-xl translate-y-0 gap-0 overflow-hidden p-0">
          <DialogTitle className="sr-only">Search</DialogTitle>
          <DialogDescription className="sr-only">
            Type to find a page or a record, then press Enter to open it.
          </DialogDescription>
          <Command shouldFilter={false} loop>
            <CommandInput
              value={text}
              onValueChange={setText}
              placeholder={placeholder}
              className="h-12"
            />
            <CommandList className="max-h-[60vh] p-2">
              {shown.map((group) => (
                <CommandGroup key={group.heading} heading={group.heading}>
                  {group.results.map((result) => {
                    const Icon = result.icon
                    const key = `${group.heading}:${result.id}`
                    return (
                      <CommandItem
                        key={key}
                        value={key}
                        onSelect={() => {
                          changeOpen(false)
                          result.onSelect()
                        }}
                        className="group gap-3 rounded-lg px-2 py-2"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium">{result.title}</span>
                          {result.subtitle && (
                            <span className="block truncate text-xs text-muted-foreground">
                              {result.subtitle}
                            </span>
                          )}
                        </span>
                        <CornerDownLeft className="h-3.5 w-3.5 opacity-0 group-data-[selected=true]:opacity-60" />
                      </CommandItem>
                    )
                  })}
                </CommandGroup>
              ))}
              {pending && (
                <div className="space-y-2 p-2" aria-label="Searching">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-3/4" />
                </div>
              )}
              {!pending && shown.length === 0 && (
                <div className="flex flex-col items-center gap-2 py-10 text-sm text-muted-foreground">
                  <SearchX className="h-6 w-6" />
                  Nothing found for “{typed}”.
                </div>
              )}
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  )
}
