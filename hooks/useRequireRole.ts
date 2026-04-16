'use client'
import { useAppSelector } from '@/lib/store/hooks'
import {
  selectIsAuthenticated,
  selectRole,
  type UserRole,
} from '@/lib/store/slices/authSlice'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export interface UseRequireRoleResult {
  isAuthorized: boolean
  isChecking: boolean
}

export function useRequireRole(
  role: UserRole | UserRole[],
): UseRequireRoleResult {
  const router = useRouter()
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const currentRole = useAppSelector(selectRole)

  const allowed = Array.isArray(role) ? role : [role]
  const isAuthorized =
    isAuthenticated && !!currentRole && allowed.includes(currentRole)
  const isChecking = !isAuthorized

  useEffect(() => {
    if (isAuthorized) return
    if (!isAuthenticated) {
      router.replace('/login')
      return
    }
    router.replace('/unauthorized')
  }, [isAuthenticated, isAuthorized, router])

  return { isAuthorized, isChecking }
}