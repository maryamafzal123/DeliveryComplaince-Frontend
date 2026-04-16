import * as dashboard from './dashboard'
import * as reports from './reports'
export * from './dashboard'
export * from './reports'

export const fleetAPI = {
  ...dashboard,
  ...reports,
}