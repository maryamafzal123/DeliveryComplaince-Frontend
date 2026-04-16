import { apiClient } from '@/lib/http/client'
import { normalizeError } from '@/lib/http/errors'
import type { Role, RoleFormData } from '@/types/admin'
import { ADMIN_URLS } from '../urls/admin'

type Id = string | number

export async function getRoles(): Promise<Role[]> {
  try {
    const { data } = await apiClient.get<Role[]>(ADMIN_URLS.roles)
    return data
  } catch (err) {
    throw new Error(normalizeError(err))
  }
}

export async function getRoleById(id: Id): Promise<Role> {
  try {
    const { data } = await apiClient.get<Role>(ADMIN_URLS.role(id))
    return data
  } catch (err) {
    throw new Error(normalizeError(err))
  }
}

export async function addRole(payload: RoleFormData): Promise<Role> {
  try {
    const { data } = await apiClient.post<Role>(ADMIN_URLS.roles, payload)
    return data
  } catch (err) {
    throw new Error(normalizeError(err))
  }
}

export async function updateRole(id: Id, payload: RoleFormData): Promise<Role> {
  try {
    const { data } = await apiClient.put<Role>(ADMIN_URLS.role(id), payload)
    return data
  } catch (err) {
    throw new Error(normalizeError(err))
  }
}