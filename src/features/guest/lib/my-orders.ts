/**
 * The orders this phone placed, so a guest finds the way back to them. The
 * token is all that is needed to follow an order, so it stays on the phone.
 */
export interface MyOrder {
  token: string
  code: string
  /** The table's code, to order more from the tracking page. */
  table: string
  name: string
  at: number
}

const KEEP_MS = 12 * 60 * 60 * 1000
const MOST = 10

const storageKey = (slug: string) => `tavola-guest-orders:${slug}`

/** Newest first; anything from an earlier visit is dropped. */
export function readMyOrders(slug: string): MyOrder[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey(slug)) ?? '[]')
    if (!Array.isArray(saved)) return []
    return (saved as MyOrder[]).filter(
      (o) => typeof o?.token === 'string' && Date.now() - o.at < KEEP_MS,
    )
  } catch {
    return []
  }
}

export function rememberOrder(slug: string, order: MyOrder) {
  const rest = readMyOrders(slug).filter((o) => o.token !== order.token)
  try {
    localStorage.setItem(storageKey(slug), JSON.stringify([order, ...rest].slice(0, MOST)))
  } catch {
    // Private browsing can refuse storage; the open page still shows the order.
  }
}
