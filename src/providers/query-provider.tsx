import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import { statusOf } from '@/lib/api-error'

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: (failureCount, error) => {
          const status = statusOf(error)
          // Never retry auth/permission/not-found/validation errors.
          if (status && [400, 401, 403, 404, 422].includes(status)) return false
          return failureCount < 2
        },
        refetchOnWindowFocus: false,
      },
      mutations: { retry: false },
    },
  })
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [client] = useState(makeQueryClient)
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}
