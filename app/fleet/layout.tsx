'use client'
import { DashboardSkeleton } from '@/components/ui/DashboardSkeleton'
import { useLogout } from '@/hooks/useLogout'
import { useRequireRole } from '@/hooks/useRequireRole'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function FleetLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const logout = useLogout()

  const { isChecking } = useRequireRole(['admin', 'fleet', 'pepsi'])

  if (isChecking) {
    return <DashboardSkeleton />
  }

  const isActive = (path: string) => pathname === path

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-blue-700 text-white px-6 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
            <span className="text-blue-700 font-bold text-sm">P</span>
          </div>
          <span className="font-bold text-sm">Smart Fleet</span>
        </div>

        <div className="flex items-center gap-1">
          <Link
            href="/fleet/dashboard"
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              isActive('/fleet/dashboard')
                ? 'bg-blue-800 text-white'
                : 'text-blue-100 hover:bg-blue-600'
            }`}
          >
            Dashboard
          </Link>

          <Link
            href="/fleet/reports/trips"
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              isActive('/fleet/reports/trips')
                ? 'bg-blue-800 text-white'
                : 'text-blue-100 hover:bg-blue-600'
            }`}
          >
            Trip Report
          </Link>

          <Link
            href="/fleet/reports/stops"
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              isActive('/fleet/reports/stops')
                ? 'bg-blue-800 text-white'
                : 'text-blue-100 hover:bg-blue-600'
            }`}
          >
            Stop Report
          </Link>

          <Link
            href="/fleet/reports/summary"
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              isActive('/fleet/reports/summary')
                ? 'bg-blue-800 text-white'
                : 'text-blue-100 hover:bg-blue-600'
            }`}
          >
            Summary Report
          </Link>
        </div>

        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-blue-100 hover:bg-blue-600 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1" />
          </svg>
          Logout
        </button>
      </nav>

      <main className="p-6">{children}</main>
    </div>
  )
}