import { useQuery } from '@tanstack/react-query'
import { Megaphone } from 'lucide-react'

import { authorizedAPI } from '@/config/axios.config'
import { queryKeys } from '@/lib/query-keys'
import { useMustChangePassword } from '@/store/store.hooks'

/** The notice platform admins can show to every signed-in venue user. */
export function MaintenanceBanner() {
  const mustChange = useMustChangePassword()
  const { data } = useQuery({
    queryKey: queryKeys.notice,
    queryFn: async () => {
      const res = await authorizedAPI.get<{ data?: { maintenance_message?: string } }>(
        '/me/notice',
      )
      return res.data.data?.maintenance_message ?? ''
    },
    enabled: !mustChange,
    refetchInterval: 5 * 60_000,
    retry: false,
  })
  if (!data) return null
  return (
    <div
      role="status"
      className="flex items-start gap-3 border-b bg-amber-500/15 px-4 py-2.5 text-sm text-amber-900 dark:text-amber-200"
    >
      <Megaphone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <p className="min-w-0 break-words">{data}</p>
    </div>
  )
}
