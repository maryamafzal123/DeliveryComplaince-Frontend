'use client'
import StatCard from '@/components/admin/StatCard'
import { adminAPI } from '@/endpoints/admin'
import { DashboardStats } from '@/types/admin'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    adminAPI.getStats()
      .then(setStats)
      .catch(() => setError('Could not load stats'))
  }, [])

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Dashboard</h1>
      <p className="text-gray-500 text-sm mb-8">Welcome back, Admin</p>

      {/* Stat Cards */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        <StatCard
          title="Total Users"
          value={stats?.total_users ?? '—'}
          color="bg-blue-100 text-blue-600"
          icon={
            <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a4 4 0 00-5-3.87M9 20H4v-2a4 4 0 015-3.87m6-4a4 4 0 11-8 0 4 4 0 018 0zm6 4a4 4 0 00-3-3.87" />
            </svg>
          }
        />
        <StatCard
          title="Total Vehicles"
          value={stats?.total_vehicles ?? '—'}
          color="bg-green-100 text-green-600"
          icon={
            <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 17a2 2 0 100 4 2 2 0 000-4zm8 0a2 2 0 100 4 2 2 0 000-4zM3 4h2l2.5 8h9L19 4H5" />
            </svg>
          }
        />
        <StatCard
          title="Total Roles"
          value={stats?.total_roles ?? '—'}
          color="bg-purple-100 text-purple-600"
          icon={
            <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m0 0v2m0-2h2m-2 0H10m9-7a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          title="Total Deliveries"
          value={stats?.total_deliveries ?? '—'}
          color="bg-orange-100 text-orange-600"
          icon={
            <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zm10 0a2 2 0 11-4 0 2 2 0 014 0zM13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10l2-2h8zm0 0l2-2h3l1-4H13" />
            </svg>
          }
        />
      </div>

      {/* Section Cards */}
      <h2 className="text-lg font-semibold text-gray-700 mb-4">Manage</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Users Card */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center gap-4 mb-5">
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a4 4 0 00-5-3.87M9 20H4v-2a4 4 0 015-3.87m6-4a4 4 0 11-8 0 4 4 0 018 0zm6 4a4 4 0 00-3-3.87" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Users</h3>
          </div>
          <div className="flex flex-col gap-2">
            <Link href="/admin/users" className="w-full text-center px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors">
              List Users
            </Link>
            <Link href="/admin/users/add" className="w-full text-center px-4 py-2 rounded-lg border border-blue-600 text-blue-600 text-sm font-medium hover:bg-blue-50 transition-colors">
              Add User
            </Link>
          </div>
        </div>

        {/* Vehicles Card */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center gap-4 mb-5">
            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 17a2 2 0 100 4 2 2 0 000-4zm8 0a2 2 0 100 4 2 2 0 000-4zM3 4h2l2.5 8h9L19 4H5" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Vehicles</h3>
          </div>
          <div className="flex flex-col gap-2">
            <Link href="/admin/vehicles" className="w-full text-center px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 transition-colors">
              List Vehicles
            </Link>
            <Link href="/admin/vehicles/add" className="w-full text-center px-4 py-2 rounded-lg border border-green-600 text-green-600 text-sm font-medium hover:bg-green-50 transition-colors">
              Add Vehicle
            </Link>
          </div>
        </div>

        {/* Roles Card */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center gap-4 mb-5">
            <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m0 0v2m0-2h2m-2 0H10m9-7a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Roles</h3>
          </div>
          <div className="flex flex-col gap-2">
            <Link href="/admin/roles" className="w-full text-center px-4 py-2 rounded-lg bg-purple-600 text-white text-sm font-medium hover:bg-purple-700 transition-colors">
              List Roles
            </Link>
            <Link href="/admin/roles/add" className="w-full text-center px-4 py-2 rounded-lg border border-purple-600 text-purple-600 text-sm font-medium hover:bg-purple-50 transition-colors">
              Add Role
            </Link>
          </div>
        </div>

      </div>
    </div>
  )
}