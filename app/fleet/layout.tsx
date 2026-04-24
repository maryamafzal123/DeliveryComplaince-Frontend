'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useLogout } from '@/hooks/useLogout'
import { useRequireRole } from '@/hooks/useRequireRole'


export default function FleetLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const handleLogout = useLogout()
  const { isAuthorized, isChecking } = useRequireRole(['fleet', 'pepsi'])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted || isChecking) return null
  if (!isAuthorized) return null

  const isActive = (path: string) => pathname === path

  const navLinks = [
    { href: '/fleet/dashboard', label: 'Dashboard' },
    { href: '/fleet/reports/trips', label: 'Trip Report' },
    { href: '/fleet/reports/stops', label: 'Stop Report' },
    { href: '/fleet/reports/summary', label: 'Summary Report' },
    { href: '/fleet/reports/overspeed', label: 'Overspeed Report' },
  ]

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
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive(link.href)
                  ? 'bg-blue-800 text-white'
                  : 'text-blue-100 hover:bg-blue-600'
              }`}
            >
              {link.label}
            </Link>
          ))}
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
