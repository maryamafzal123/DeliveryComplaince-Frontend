'use client'
import { logout as logoutRequest } from '@/endpoints/auth'
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks'
import {
  clearAuth,
  selectRefreshToken,
} from '@/lib/store/slices/authSlice'
import { useRouter } from 'next/navigation'
import { useCallback } from 'react'

export function useLogout() {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const refreshToken = useAppSelector(selectRefreshToken)

  return useCallback(() => {
    // Fire-and-forget: backend blacklist call must not block the UI.
    if (refreshToken) {
      void logoutRequest(refreshToken)
    }
    dispatch(clearAuth())
    router.push('/login')
  }, [refreshToken, dispatch, router])
}