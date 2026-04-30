const FLEET_BASE = '/api/fleet'

export const FLEET_URLS = {
  dashboard: `${FLEET_BASE}/dashboard/`,
  devices: `${FLEET_BASE}/dashboard/devices/`,
  trips: `${FLEET_BASE}/reports/trips/`,
  stops: `${FLEET_BASE}/reports/stops/`,
  summary: `${FLEET_BASE}/reports/summary/`,
  route: `${FLEET_BASE}/reports/route/`,
  overspeed: `${FLEET_BASE}/reports/overspeed/`,
  speed: `${FLEET_BASE}/reports/speed/`,
  activity: `${FLEET_BASE}/reports/activity/`,
  movement: `${FLEET_BASE}/reports/movement/`,
  driverSafety: `${FLEET_BASE}/reports/driver-safety/`,
  idle: `${FLEET_BASE}/reports/idle/`,
  idleChart: `${FLEET_BASE}/reports/idle-chart/`,
  poi: `${FLEET_BASE}/reports/poi/`,
  detailTrips: `${FLEET_BASE}/reports/detail-trips/`,
  cutoffStatus: `${FLEET_BASE}/commands/cutoff-status/`,
  cutoffTrigger: `${FLEET_BASE}/commands/cutoff-trigger/`,
} as const
