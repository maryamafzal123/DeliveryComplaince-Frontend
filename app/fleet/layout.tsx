'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { getAccessToken, getRole, removeTokens } from '@/lib/auth'
import { getRefreshToken } from '@/lib/auth'
import { authAPI } from '@/lib/api'

export default function FleetLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const token = getAccessToken()
    if (!token) {
      router.replace('/login')
      return
    }
    const role = getRole(token)
    if (role !== 'fleet' && role !== 'pepsi' && role !== 'admin') {
      router.replace('/login')
    }
  }, [router])

  const handleLogout = async () => {
    try {
      const refresh = getRefreshToken()
      if (refresh) {
        await authAPI.logout(refresh)
      }
    } catch {
      // continue logout even if server fails
    } finally {
      removeTokens()
      router.push('/login')
    }
  }

  const isActive = (path: string) => pathname === path

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-blue-700 text-white px-6 py-3 flex items-center justify-between shadow-md">
        
        {/* Left - Logo */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
            <span className="text-blue-700 font-bold text-sm">P</span>
          </div>
          <span className="font-bold text-sm">Smart Fleet</span>
        </div>

        {/* Center - Nav Links */}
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

        {/* Right - Logout */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-blue-100 hover:bg-blue-600 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1" />
          </svg>
          Logout
        </button>
      </nav>

      {/* Page content */}
      <main className="p-6">
        {children}
      </main>
    </div>
  )
}