'use client'
import { Spinner } from '@/components/ui/spinner'
import { getDashboardRoute } from '@/lib/auth-redirect'
import { useAppSelector } from '@/lib/store/hooks'
import { selectIsAuthenticated, selectRole } from '@/lib/store/slices/authSlice'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function Home() {
  const router = useRouter()
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const role = useAppSelector(selectRole)

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login')
      return
    }
    router.replace(getDashboardRoute(role))
  }, [isAuthenticated, role, router])

  return (
    <div
      role="status"
      aria-label="Redirecting"
      className="flex min-h-screen w-full items-center justify-center"
    >
      <Spinner className="size-8 text-muted-foreground" />
    </div>
  )
}