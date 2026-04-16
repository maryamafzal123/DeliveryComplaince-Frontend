const FLEET_BASE = '/api/v1/fleet'

export const FLEET_URLS = {
  dashboard: `${FLEET_BASE}/dashboard/`,
  trips: `${FLEET_BASE}/reports/trips/`,
  stops: `${FLEET_BASE}/reports/stops/`,
  summary: `${FLEET_BASE}/reports/summary/`,
  route: `${FLEET_BASE}/reports/route/`,
} as const