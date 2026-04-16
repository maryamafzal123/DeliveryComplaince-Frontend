import * as dashboard from './dashboard'
import * as roles from './roles'
import * as users from './users'
import * as vehicles from './vehicles'
export * from './dashboard'
export * from './roles'
export * from './users'
export * from './vehicles'

export const adminAPI = {
  ...dashboard,
  ...users,
  ...vehicles,
  ...roles,
}