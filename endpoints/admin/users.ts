import { apiClient } from '@/lib/http/client'
import { normalizeError } from '@/lib/http/errors'
import type { AdminUser, UserFormData } from '@/types/admin'
import { ADMIN_URLS } from '../urls/admin'

type Id = string | number

export async function getUsers(): Promise<AdminUser[]> {
  try {
    const { data } = await apiClient.get<AdminUser[]>(ADMIN_URLS.users)
    return data
  } catch (err) {
    throw new Error(normalizeError(err))
  }
}

export async function getUser(id: Id): Promise<AdminUser> {
  try {
    const { data } = await apiClient.get<AdminUser>(ADMIN_URLS.user(id))
    return data
  } catch (err) {
    throw new Error(normalizeError(err))
  }
}

export async function addUser(payload: UserFormData): Promise<AdminUser> {
  try {
    const { data } = await apiClient.post<AdminUser>(ADMIN_URLS.users, payload)
    return data
  } catch (err) {
    throw new Error(normalizeError(err))
  }
}

export async function updateUser(
  id: Id,
  payload: Partial<UserFormData>,
): Promise<AdminUser> {
  try {
    const { data } = await apiClient.put<AdminUser>(ADMIN_URLS.user(id), payload)
    return data
  } catch (err) {
    throw new Error(normalizeError(err))
  }
}

export async function deleteUser(id: Id): Promise<void> {
  try {
    await apiClient.delete(ADMIN_URLS.user(id))
  } catch (err) {
    throw new Error(normalizeError(err))
  }
}

export async function restoreUser(id: Id): Promise<AdminUser> {
  try {
    const { data } = await apiClient.post<AdminUser>(ADMIN_URLS.restoreUser(id))
    return data
  } catch (err) {
    throw new Error(normalizeError(err))
  }
}
