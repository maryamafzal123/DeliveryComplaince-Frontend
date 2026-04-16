import type { UserRole } from '@/lib/store/slices/authSlice'

export function getDashboardRoute(role: UserRole | null | undefined): string {
  switch (role) {
    case 'admin':
      return '/admin'
    case 'fleet':
      return '/fleet/dashboard'
    case 'pepsi':
      return '/pepsi/dashboard'
    default:
      return '/login'
  }
}