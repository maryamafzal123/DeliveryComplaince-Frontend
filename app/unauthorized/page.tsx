'use client'
import { Button } from '@/components/ui/button'
import { useLogout } from '@/hooks/useLogout'
import Link from 'next/link'

export default function UnauthorizedPage() {
  const logout = useLogout()

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gray-50 px-6">
      <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200 shadow-sm p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
          <svg
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4h.01M4.93 19h14.14c1.54 0 2.5-1.67 1.73-3L13.73 4.99c-.77-1.33-2.69-1.33-3.46 0L3.2 16c-.77 1.33.19 3 1.73 3z"
            />
          </svg>
        </div>
        <h1 className="text-xl font-bold text-gray-900 mb-2">Access denied</h1>
        <p className="text-sm text-gray-500 mb-6">
          You don&apos;t have permission to view this page. Sign in with an
          authorized account or return to your dashboard.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link href="/">
            <Button type="button" variant="default">
              Go home
            </Button>
          </Link>
          <Button type="button" variant="secondary" onClick={logout}>
            Sign out
          </Button>
        </div>
      </div>
    </div>
  )
}