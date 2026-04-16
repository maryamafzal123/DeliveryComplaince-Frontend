import { apiClient } from '@/lib/http/client'
import { normalizeError } from '@/lib/http/errors'
import { FLEET_URLS } from '../urls/fleet'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getDashboard<T = any>(): Promise<T> {
  try {
    const { data } = await apiClient.get<T>(FLEET_URLS.dashboard)
    return data
  } catch (err) {
    throw new Error(normalizeError(err))
  }
}