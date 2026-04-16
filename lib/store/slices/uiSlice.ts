import { createSlice, PayloadAction, nanoid } from '@reduxjs/toolkit'
import type { RootState } from '@/lib/store'

export type NotificationType = 'success' | 'error' | 'info'

export interface Notification {
  id: string
  message: string
  type: NotificationType
}

export interface UiState {
  notifications: Notification[]
}

const initialState: UiState = {
  notifications: [],
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    addNotification: {
      reducer(state, action: PayloadAction<Notification>) {
        state.notifications.push(action.payload)
      },
      prepare(input: { message: string; type?: NotificationType }) {
        return {
          payload: {
            id: nanoid(),
            message: input.message,
            type: input.type ?? 'info',
          } as Notification,
        }
      },
    },
    removeNotification(state, action: PayloadAction<string>) {
      state.notifications = state.notifications.filter((n) => n.id !== action.payload)
    },
    clearNotifications(state) {
      state.notifications = []
    },
  },
})

export const { addNotification, removeNotification, clearNotifications } = uiSlice.actions

export default uiSlice.reducer

export const selectNotifications = (s: RootState): Notification[] => s.ui.notifications
