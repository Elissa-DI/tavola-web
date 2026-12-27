import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { CookiesProvider } from 'react-cookie'
import { Provider as ReduxProvider } from 'react-redux'
import { PersistGate } from 'redux-persist/integration/react'

import GeneralError from '@/components/error/general-error'
import { AuthProvider } from '@/providers/auth-provider'
import { RoutePending } from '@/components/route-pending'
import { ConfirmProvider } from '@/components/confirm-dialog'
import { makeQueryClient } from '@/providers/query-provider'
import { ThemeProvider } from '@/providers/theme-provider'
import { persistor, store } from '@/store/store'
import { routeTree } from './routeTree.gen'
import '@/styles/globals.css'

const queryClient = makeQueryClient()

const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: 'intent',
  defaultPendingComponent: RoutePending,
  defaultPendingMs: 300,
  defaultErrorComponent: GeneralError,
  scrollRestoration: true,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ReduxProvider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <CookiesProvider>
          <ThemeProvider>
            <QueryClientProvider client={queryClient}>
              <ConfirmProvider>
                <AuthProvider>
                  <RouterProvider router={router} />
                </AuthProvider>
              </ConfirmProvider>
            </QueryClientProvider>
          </ThemeProvider>
        </CookiesProvider>
      </PersistGate>
    </ReduxProvider>
  </StrictMode>,
)
