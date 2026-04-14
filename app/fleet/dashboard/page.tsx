'use client'

import { useEffect, useState } from 'react'
import { fleetAPI } from '@/lib/api'
import { Device, Group } from '@/types/fleet'

export default function FleetDashboardPage() {
  const [devices, setDevices] = useState<Device[]>([])
  const [groups, setGroups] = useState<Group[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedGroup, setSelectedGroup] = useState<string>('All')
  const [search, setSearch] = useState('')

  useEffect(() => {
    fleetAPI.getDashboard()
      .then((data) => {
        setDevices(data.devices || [])
        setGroups(data.groups || [])
      })
      .catch(() => setError('Failed to load fleet data'))
      .finally(() => setLoading(false))
  }, [])

  // Filter devices by group and search
  const filteredDevices = devices.filter((device) => {
    const matchesGroup = selectedGroup === 'All' || device.groupId === Number(selectedGroup)
    const matchesSearch = device.name.toLowerCase().includes(search.toLowerCase())
    return matchesGroup && matchesSearch
  })

  const onlineCount = devices.filter(d => d.status === 'online').length
  const offlineCount = devices.filter(d => d.status !== 'online').length

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Fleet Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Live vehicle tracking</p>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Vehicles</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{devices.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <p className="text-sm text-gray-500">Online</p>
          <p className="text-3xl font-bold text-green-600 mt-1">{onlineCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <p className="text-sm text-gray-500">Offline</p>
          <p className="text-3xl font-bold text-red-500 mt-1">{offlineCount}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-4">
        <input
          type="text"
          placeholder="Search vehicle..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
        />
        <select
          value={selectedGroup}
          onChange={(e) => setSelectedGroup(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="All">All Groups</option>
          {groups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.name}
            </option>
          ))}
        </select>
      </div>

      {/* Vehicles Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-400">Loading vehicles...</div>
        ) : filteredDevices.length === 0 ? (
          <div className="p-12 text-center text-gray-400">No vehicles found.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Vehicle</th>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Status</th>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Speed</th>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Last Update</th>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Model</th>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Contact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredDevices.map((device) => (
                <tr key={device.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {device.name}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      device.status === 'online'
                        ? 'bg-green-100 text-green-700'
                        : device.status === 'moving'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}>
                      {device.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {device.position
                      ? `${Math.round(device.position.speed * 1.852)} km/h`
                      : '—'}
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {device.lastUpdate
                      ? new Date(device.lastUpdate).toLocaleString()
                      : '—'}
                  </td>
                  <td className="px-6 py-4 text-gray-600">{device.model || '—'}</td>
                  <td className="px-6 py-4 text-gray-600">{device.contact || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}