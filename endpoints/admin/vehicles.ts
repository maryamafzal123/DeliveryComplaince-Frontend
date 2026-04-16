import { apiClient } from '@/lib/http/client'
import { normalizeError } from '@/lib/http/errors'
import type { TraccarDevice, Vehicle, VehicleFormData } from '@/types/admin'
import { ADMIN_URLS } from '../urls/admin'

type Id = string | number

export async function getVehicles(): Promise<Vehicle[]> {
  try {
    const { data } = await apiClient.get<Vehicle[]>(ADMIN_URLS.vehicles)
    return data
  } catch (err) {
    throw new Error(normalizeError(err))
  }
}

export async function getVehicle(id: Id): Promise<Vehicle> {
  try {
    const { data } = await apiClient.get<Vehicle>(ADMIN_URLS.vehicle(id))
    return data
  } catch (err) {
    throw new Error(normalizeError(err))
  }
}

export async function addVehicle(payload: VehicleFormData): Promise<Vehicle> {
  try {
    const { data } = await apiClient.post<Vehicle>(ADMIN_URLS.vehicles, payload)
    return data
  } catch (err) {
    throw new Error(normalizeError(err))
  }
}

export async function updateVehicle(
  id: Id,
  payload: Partial<VehicleFormData>,
): Promise<Vehicle> {
  try {
    const { data } = await apiClient.put<Vehicle>(
      ADMIN_URLS.vehicle(id),
      payload,
    )
    return data
  } catch (err) {
    throw new Error(normalizeError(err))
  }
}

export async function deleteVehicle(id: Id): Promise<void> {
  try {
    await apiClient.delete(ADMIN_URLS.vehicle(id))
  } catch (err) {
    throw new Error(normalizeError(err))
  }
}

export async function getTraccarDevices(): Promise<TraccarDevice[]> {
  try {
    const { data } = await apiClient.get<TraccarDevice[]>(
      ADMIN_URLS.traccarDevices,
    )
    return data
  } catch (err) {
    throw new Error(normalizeError(err))
  }
}