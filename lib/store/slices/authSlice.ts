import type { RootState } from "@/lib/store"
import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export type UserRole = 'admin' | 'fleet' | 'pepsi'

export interface AuthUser {
  id: number | null
  email: string | null
  role: UserRole | null
  permissions: string[]
}

export interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  user: AuthUser | null
}

const initialState: AuthState = {
  accessToken: null,
  refreshToken: null,
  user: null,
}

export interface SetCredentialsPayload {
  accessToken: string
  refreshToken: string
  user: AuthUser
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<SetCredentialsPayload>) {
      state.accessToken = action.payload.accessToken
      state.refreshToken = action.payload.refreshToken
      state.user = action.payload.user
    },
    updateAccessToken(state, action: PayloadAction<string>) {
      state.accessToken = action.payload
    },
    clearAuth(state) {
      state.accessToken = null
      state.refreshToken = null
      state.user = null
    },
  },
})

export const { setCredentials, updateAccessToken, clearAuth } = authSlice.actions

export default authSlice.reducer

export const selectAccessToken = (s: RootState) => s.auth.accessToken
export const selectRefreshToken = (s: RootState) => s.auth.refreshToken
export const selectUser = (s: RootState) => s.auth.user
export const selectRole = (s: RootState): UserRole | null => s.auth.user?.role ?? null
export const selectIsAuthenticated = (s: RootState): boolean => !!s.auth.accessToken
export const selectHasPermission = (permission: string) => (s: RootState): boolean =>
  !!s.auth.user?.permissions?.includes(permission)