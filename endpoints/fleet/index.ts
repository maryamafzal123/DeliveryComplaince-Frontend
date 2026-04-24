import { getDashboard, getDevices } from './dashboard'
import { getTrips, getStops, getSummary, getRoute, getOverspeed } from './reports'

export * from './dashboard'
export * from './reports'

export const fleetAPI = {
  getDashboard,
  getDevices,
  getTrips,
  getStops,
  getSummary,
  getRoute,
  getOverspeed,
}
