import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface UiState {
  /** Persisted preference for the collapsible app sidebar. */
  sidebarOpen: boolean
}

const initialState: UiState = {
  sidebarOpen: true,
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setSidebarOpen(state, action: PayloadAction<boolean>) {
      state.sidebarOpen = action.payload
    },
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen
    },
  },
})

export const { setSidebarOpen, toggleSidebar } = uiSlice.actions
export default uiSlice.reducer
