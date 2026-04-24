import { apiClient } from '@/lib/http/client'
import { normalizeError } from '@/lib/http/errors'
import { FLEET_URLS } from '../urls/fleet'

// Full dashboard - used only by dashboard page (map + positions + geofences)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getDashboard<T = any>(): Promise<T> {
  try {
    const { data } = await apiClient.get<T>(FLEET_URLS.dashboard)
    return data
  } catch (err) {
    throw new Error(normalizeError(err))
  }
}

// Lightweight devices list - used by report pages for vehicle dropdown
// Much faster than getDashboard (no positions, geofences, groups)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getDevices<T = any>(): Promise<T> {
  try {
    const { data } = await apiClient.get<T>(FLEET_URLS.devices)
    return data
  } catch (err) {
    throw new Error(normalizeError(err))
  }
}
