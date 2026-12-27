import { combineReducers, configureStore } from '@reduxjs/toolkit'
import {
  createTransform,
  persistReducer,
  persistStore,
  FLUSH,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  REHYDRATE,
} from 'redux-persist'
import storage from 'redux-persist/lib/storage'

import authReducer, {
  type AuthState,
} from '@/features/auth/store/slices/auth.slice'
import platformReducer from '@/features/platform/store/platform.slice'
import uiReducer from '@/store/ui.slice'

const rootReducer = combineReducers({
  auth: authReducer,
  platform: platformReducer,
  ui: uiReducer,
})

// Only session/client state is persisted. Server data lives in React Query, so
// it is never persisted here.

// `sessionExpired` is a transient runtime flag: never write it to storage, or the
// re-auth modal would reappear on the next visit.
const dropTransientAuth = createTransform<AuthState, AuthState>(
  (auth) => ({ ...auth, sessionExpired: false }),
  null,
  { whitelist: ['auth'] },
)

const persistConfig = {
  key: 'tavola-root',
  version: 1,
  storage,
  whitelist: ['auth', 'platform', 'ui'],
  transforms: [dropTransientAuth],
}

const persistedReducer = persistReducer<ReturnType<typeof rootReducer>>(
  persistConfig,
  rootReducer,
)

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
})

export const persistor = persistStore(store)

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
