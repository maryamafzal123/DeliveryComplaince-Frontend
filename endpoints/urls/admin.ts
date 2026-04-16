const ADMIN_BASE = '/api/v1/admin'

export const ADMIN_URLS = {
  stats: `${ADMIN_BASE}/dashboard/stats/`,
  users: `${ADMIN_BASE}/users/`,
  user: (id: string | number) => `${ADMIN_BASE}/users/${id}/`,
  restoreUser: (id: string | number) => `${ADMIN_BASE}/users/${id}/restore/`,
  vehicles: `${ADMIN_BASE}/vehicles/`,
  vehicle: (id: string | number) => `${ADMIN_BASE}/vehicles/${id}/`,
  traccarDevices: `${ADMIN_BASE}/vehicles/traccar-devices/`,
  roles: `${ADMIN_BASE}/roles/`,
  role: (id: string | number) => `${ADMIN_BASE}/roles/${id}/`,
} as const