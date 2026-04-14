'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { removeTokens } from '@/lib/auth'
import { getRefreshToken } from '@/lib/auth'
import { authAPI } from '@/lib/api'

const navSections = [
  {
    label: 'Users',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a4 4 0 00-5-3.87M9 20H4v-2a4 4 0 015-3.87m6-4a4 4 0 11-8 0 4 4 0 018 0zm6 4a4 4 0 00-3-3.87" />
      </svg>
    ),
    children: [
      { label: 'List Users', href: '/admin/users' },
      { label: 'Add User', href: '/admin/users/add' },
    ],
  },
  {
    label: 'Vehicles',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 17a2 2 0 100 4 2 2 0 000-4zm8 0a2 2 0 100 4 2 2 0 000-4zM3 4h2l2.5 8h9L19 4H5" />
      </svg>
    ),
    children: [
      { label: 'List Vehicles', href: '/admin/vehicles' },
      { label: 'Add Vehicle', href: '/admin/vehicles/add' },
    ],
  },
  {
    label: 'Roles',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m0 0v2m0-2h2m-2 0H10m9-7a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    children: [
      { label: 'List Roles', href: '/admin/roles' },
      { label: 'Add Role', href: '/admin/roles/add' },
    ],
  },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
  try {
    const refresh = getRefreshToken()
    if (refresh) {
      await authAPI.logout(refresh)   // blacklist on server
    }
  } catch {
    // if server is down, still log out locally
  } finally {
    removeTokens()
    router.push('/login')
  }
}

  return (
    <aside className="w-64 min-h-screen bg-blue-700 text-white flex flex-col">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-blue-600">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center">
            <span className="text-blue-700 font-bold text-lg">P</span>
          </div>
          <div>
            <p className="font-bold text-sm leading-tight">Delivery Compliance</p>
            <p className="text-blue-300 text-xs">Admin Panel</p>
          </div>
        </div>
      </div>

      {/* Dashboard link */}
      <nav className="flex-1 px-4 py-4 space-y-1">
        <Link
          href="/admin"
          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
            pathname === '/admin'
              ? 'bg-blue-800 text-white'
              : 'text-blue-100 hover:bg-blue-600'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l9-9 9 9M5 10v9a1 1 0 001 1h4v-5h4v5h4a1 1 0 001-1v-9" />
          </svg>
          Dashboard
        </Link>

        {/* Section groups */}
        {navSections.map((section) => {
          const isActive = section.children.some((c) => pathname.startsWith(c.href))
          return (
            <div key={section.label}>
              {/* Section header */}
              <div className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold mt-2 ${
                isActive ? 'text-white' : 'text-blue-300'
              }`}>
                {section.icon}
                {section.label}
              </div>
              {/* Children */}
              <div className="ml-4 mt-1 space-y-1 border-l border-blue-600 pl-3">
                {section.children.map((child) => (
                  <Link
                    key={child.href}
                    href={child.href}
                    className={`block px-3 py-1.5 rounded-lg text-sm transition-colors ${
                      pathname === child.href
                        ? 'bg-blue-800 text-white font-medium'
                        : 'text-blue-200 hover:bg-blue-600 hover:text-white'
                    }`}
                  >
                    {child.label}
                  </Link>
                ))}
              </div>
            </div>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="px-4 py-4 border-t border-blue-600">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-blue-200 hover:bg-blue-600 hover:text-white transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1" />
          </svg>
          Logout
        </button>
      </div>
    </aside>
  )
}
