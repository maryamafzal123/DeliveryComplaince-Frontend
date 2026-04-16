import axios, { AxiosInstance } from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? ''

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Public client for login / refresh / any route that must not send Bearer.
export const publicClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

type GetToken = () => string | null
type OnUnauthenticated = () => void

let getTokenImpl: GetToken = () => null
let onUnauthenticatedImpl: OnUnauthenticated = () => { }
let requestInterceptorAttached = false

export function setupClient(
  getToken: GetToken,
  onUnauthenticated: OnUnauthenticated,
): void {
  getTokenImpl = getToken
  onUnauthenticatedImpl = onUnauthenticated

  if (requestInterceptorAttached) return
  requestInterceptorAttached = true

  apiClient.interceptors.request.use((config) => {
    const token = getTokenImpl()
    if (token && config.headers) {
      config.headers.set('Authorization', `Bearer ${token}`)
    }
    return config
  })
}

export function getOnUnauthenticated(): OnUnauthenticated {
  return onUnauthenticatedImpl
}