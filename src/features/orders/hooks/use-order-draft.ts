import { useCallback, useEffect, useState } from 'react'

import { checkoutDefaults, type CheckoutValues } from '../schemas/order.schema'

export type OrderStep = 'dishes' | 'checkout'

interface Draft {
  step: OrderStep
  values: CheckoutValues
  /** The table the page was opened for, so a later choice is not overwritten. */
  from?: string
}

function read(key: string, tableId?: string): Draft {
  let saved: Partial<Draft> = {}
  try {
    saved = (JSON.parse(sessionStorage.getItem(key) ?? '{}') as Partial<Draft> | null) ?? {}
  } catch {
    /* Unreadable: start clean. */
  }
  const values = { ...checkoutDefaults, ...saved.values }
  if (values.type !== 'takeaway') values.type = 'dine_in'
  if (tableId && tableId !== saved.from) {
    values.type = 'dine_in'
    values.table_id = tableId
  }
  return {
    step: saved.step === 'checkout' ? 'checkout' : 'dishes',
    values,
    from: tableId ?? saved.from,
  }
}

/**
 * Where the order goes, kept while it is being put together. Closing the sheet
 * by accident, or reloading the tab, continues at the same step.
 */
export function useOrderDraft(storageKey: string, tableId?: string) {
  const [draft, setDraft] = useState(() => read(storageKey, tableId))

  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(draft))
    } catch {
      /* Private mode: the draft lasts until the page closes. */
    }
  }, [storageKey, draft])

  return {
    step: draft.step,
    values: draft.values,
    setStep: useCallback((step: OrderStep) => setDraft((d) => ({ ...d, step })), []),
    setValues: useCallback((values: CheckoutValues) => setDraft((d) => ({ ...d, values })), []),
    /** After an order is sent or emptied. The table the page came for stays. */
    reset: useCallback(
      () =>
        setDraft((d) => ({
          ...d,
          step: 'dishes',
          values: { ...checkoutDefaults, table_id: tableId ?? '' },
        })),
      [tableId],
    ),
  }
}

export type OrderDraft = ReturnType<typeof useOrderDraft>
