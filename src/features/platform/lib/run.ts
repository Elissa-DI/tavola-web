import { toast } from 'sonner'

import { getApiErrorMessage } from '@/lib/api-error'

/** Await an action and report how it went. Resolves to whether it worked. */
export async function run(
  action: Promise<unknown>,
  success: string,
  failure: string,
): Promise<boolean> {
  try {
    await action
    toast.success(success)
    return true
  } catch (err) {
    toast.error(getApiErrorMessage(err, failure))
    return false
  }
}
