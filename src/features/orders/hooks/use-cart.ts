import { useEffect, useMemo, useState } from 'react'

import { type CartLine, lineEstimateCents } from '../schemas/order.schema'

export const MAX_QUANTITY = 20

const signature = (l: CartLine) =>
  JSON.stringify([l.menu_item_id, l.variant_id, l.modifiers.map((m) => m.id).sort(), l.notes])

function read(key: string): CartLine[] {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(key) ?? '[]')
    return Array.isArray(saved) ? (saved as CartLine[]) : []
  } catch {
    return []
  }
}

/** An order being put together. It survives a reload of the tab. */
export function useCart(storageKey: string) {
  const [lines, setLines] = useState<CartLine[]>(() => read(storageKey))

  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(lines))
    } catch {
      /* Private mode: the cart lasts until the page closes. */
    }
  }, [storageKey, lines])

  return useMemo(
    () => ({
      lines,
      count: lines.reduce((sum, l) => sum + l.quantity, 0),
      hasProblem: lines.some((l) => !!l.problem),
      totalCents: lines.reduce((sum, l) => sum + lineEstimateCents(l), 0),
      /** How many of a dish are in the cart, over all its options. */
      quantityOf: (itemId: string) =>
        lines.reduce((sum, l) => sum + (l.menu_item_id === itemId ? l.quantity : 0), 0),
      /** The same dish with the same options joins its existing line. */
      add: (line: CartLine) =>
        setLines((prev) => {
          const same = prev.find((l) => signature(l) === signature(line))
          if (!same) return [...prev, line]
          const quantity = Math.min(MAX_QUANTITY, same.quantity + line.quantity)
          return prev.map((l) => (l === same ? { ...l, quantity, problem: undefined } : l))
        }),
      /** Zero removes the line. */
      setQuantity: (uid: string, quantity: number) =>
        setLines((prev) =>
          quantity < 1
            ? prev.filter((l) => l.uid !== uid)
            : prev.map((l) =>
                l.uid === uid ? { ...l, quantity: Math.min(MAX_QUANTITY, quantity) } : l,
              ),
        ),
      setNotes: (uid: string, notes: string) =>
        setLines((prev) => prev.map((l) => (l.uid === uid ? { ...l, notes } : l))),
      /** Marks the refused lines, by their position in the order that was sent. */
      flag: (problems: Map<number, NonNullable<CartLine['problem']>>) =>
        setLines((prev) => prev.map((l, i) => ({ ...l, problem: problems.get(i) }))),
      /** Puts a line with new choices where the old one was. */
      replace: (uid: string, line: CartLine) =>
        setLines((prev) => prev.map((l) => (l.uid === uid ? { ...line, uid } : l))),
      remove: (uids: string[]) => setLines((prev) => prev.filter((l) => !uids.includes(l.uid))),
      /** Puts removed lines back, at the end. */
      restore: (removed: CartLine[]) =>
        setLines((prev) => [
          ...prev,
          ...removed.filter((r) => !prev.some((l) => l.uid === r.uid)),
        ]),
      clear: () => setLines([]),
    }),
    [lines],
  )
}

export type Cart = ReturnType<typeof useCart>
