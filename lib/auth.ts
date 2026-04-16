import type { UserRole } from '@/lib/store/slices/authSlice'

export const getRoleFromAccessToken = (token: string): UserRole | null => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    const roles: string[] = payload.roles || []
    if (roles.includes('admin')) return 'admin'
    if (roles.includes('fleet')) return 'fleet'
    if (roles.includes('pepsi')) return 'pepsi'
    return null
  } catch {
    return null
  }
}