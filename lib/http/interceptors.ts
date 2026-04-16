import { AUTH_URLS } from '@/endpoints/urls/auth'
import type { AppStore } from '@/lib/store'
import { clearAuth, selectRefreshToken, updateAccessToken } from '@/lib/store/slices/authSlice'
import { addNotification } from '@/lib/store/slices/uiSlice'
import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { apiClient, getOnUnauthenticated } from './client'
import { normalizeError } from './errors'

const REFRESH_URL = AUTH_URLS.refresh

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? ''

let refreshPromise: Promise<string> | null = null
let responseInterceptorAttached = false

async function runRefresh(refreshToken: string): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = axios
      .post(
        `${API_URL}${REFRESH_URL}`,
        { refresh: refreshToken },
        { headers: { 'Content-Type': 'application/json' } },
      )
      .then((res) => {
        const next = res.data?.access ?? res.data?.tokens?.access
        if (typeof next !== 'string' || !next) {
          throw new Error('Refresh response missing access token')
        }
        return next
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

type RetriableRequest = InternalAxiosRequestConfig & { _retry?: boolean }

export function setupRefreshInterceptor(store: AppStore): void {
  if (responseInterceptorAttached) return
  responseInterceptorAttached = true

  apiClient.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const status = error.response?.status
      const originalRequest = error.config as RetriableRequest | undefined

      if (status === 401 && originalRequest && !originalRequest._retry) {
        const refreshToken = selectRefreshToken(store.getState())
        if (!refreshToken || !REFRESH_URL) {
          store.dispatch(clearAuth())
          getOnUnauthenticated()()
          return Promise.reject(error)
        }
        try {
          const newAccess = await runRefresh(refreshToken)
          store.dispatch(updateAccessToken(newAccess))
          originalRequest._retry = true
          originalRequest.headers?.set('Authorization', `Bearer ${newAccess}`)
          return apiClient(originalRequest)
        } catch (refreshError) {
          store.dispatch(clearAuth())
          getOnUnauthenticated()()
          return Promise.reject(refreshError)
        }
      }

      if (typeof status === 'number' && status >= 500) {
        store.dispatch(
          addNotification({ message: normalizeError(error), type: 'error' }),
        )
      }

      return Promise.reject(error)
    },
  )
}