const FLEET_BASE = '/api/fleet'

export const FLEET_URLS = {
  dashboard: `${FLEET_BASE}/dashboard/`,
  devices: `${FLEET_BASE}/dashboard/devices/`,
  trips: `${FLEET_BASE}/reports/trips/`,
  stops: `${FLEET_BASE}/reports/stops/`,
  summary: `${FLEET_BASE}/reports/summary/`,
  route: `${FLEET_BASE}/reports/route/`,
  overspeed: `${FLEET_BASE}/reports/overspeed/`,
} as const
