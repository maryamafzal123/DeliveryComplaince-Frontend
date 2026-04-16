import { apiClient } from '@/lib/http/client'
import { normalizeError } from '@/lib/http/errors'
import type { DashboardStats } from '@/types/admin'

import { ADMIN_URLS } from '../urls/admin'

export async function getStats(): Promise<DashboardStats> {
  try {
    const { data } = await apiClient.get<DashboardStats>(ADMIN_URLS.stats)
    return data
  } catch (err) {
    throw new Error(normalizeError(err))
  }
}