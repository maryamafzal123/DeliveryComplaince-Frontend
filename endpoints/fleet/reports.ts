import { apiClient } from '@/lib/http/client'
import { normalizeError } from '@/lib/http/errors'
import { FLEET_URLS } from '../urls/fleet'

type ReportRange = { deviceId: number; from: string; to: string }

async function getReport<T>(url: string, range: ReportRange): Promise<T> {
  try {
    const { data } = await apiClient.get<T>(url, {
      params: { deviceId: range.deviceId, from: range.from, to: range.to },
    })
    return data
  } catch (err) {
    throw new Error(normalizeError(err))
  }
}

/* eslint-disable @typescript-eslint/no-explicit-any */

export async function getTrips<T = any>(deviceId: number, from: string, to: string): Promise<T> {
  return getReport<T>(FLEET_URLS.trips, { deviceId, from, to })
}

export async function getStops<T = any>(deviceId: number, from: string, to: string): Promise<T> {
  return getReport<T>(FLEET_URLS.stops, { deviceId, from, to })
}

export async function getSummary<T = any>(deviceId: number, from: string, to: string): Promise<T> {
  return getReport<T>(FLEET_URLS.summary, { deviceId, from, to })
}

export async function getRoute<T = any>(deviceId: number, from: string, to: string): Promise<T> {
  return getReport<T>(FLEET_URLS.route, { deviceId, from, to })
}

export async function getOverspeed<T = any>(
  deviceId: number,
  from: string,
  to: string,
  speedLimit?: number,
): Promise<T> {
  try {
    const params: Record<string, unknown> = { deviceId, from, to }
    if (speedLimit && speedLimit > 0) params.speedLimit = speedLimit
    const { data } = await apiClient.get<T>(FLEET_URLS.overspeed, { params })
    return data
  } catch (err) {
    throw new Error(normalizeError(err))
  }
}

export async function getSpeed<T = any>(deviceId: number, from: string, to: string): Promise<T> {
  return getReport<T>(FLEET_URLS.speed, { deviceId, from, to })
}

export async function getActivity<T = any>(deviceId: number, from: string, to: string): Promise<T> {
  return getReport<T>(FLEET_URLS.activity, { deviceId, from, to })
}

export async function getMovement<T = any>(deviceId: number, from: string, to: string): Promise<T> {
  return getReport<T>(FLEET_URLS.movement, { deviceId, from, to })
}

export async function getDriverSafety<T = any>(deviceId: number, from: string, to: string): Promise<T> {
  return getReport<T>(FLEET_URLS.driverSafety, { deviceId, from, to })
}
