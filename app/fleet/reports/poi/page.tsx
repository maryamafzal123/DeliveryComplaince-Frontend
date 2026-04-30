'use client'

import { useState, useEffect } from 'react'
import { getDevices } from '@/endpoints/fleet/dashboard'
import { Device } from '@/types/fleet'
import { apiClient } from '@/lib/http/client'
import { normalizeError } from '@/lib/http/errors'
import { FLEET_URLS } from '@/endpoints/urls/fleet'

interface PoiEvent {
  deviceId: number
  deviceName: string
  enterTime: string
  exitTime: string
  enterLat: number | string
  enterLng: number | string
  exitLat: number | string
  exitLng: number | string
  enterGeofenceId: number | string
  exitGeofenceId: number | string
  geofenceName: string
}

const formatDuration = (enterTime: string, exitTime: string) => {
  if (enterTime === 'N/A' || exitTime === 'N/A') return 'N/A'
  try {
    const diff = new Date(exitTime).getTime() - new Date(enterTime).getTime()
    if (diff < 0) return 'N/A'
    const hrs = Math.floor(diff / 3600000)
    const mins = Math.floor((diff % 3600000) / 60000)
    if (hrs > 0) return `${hrs}h ${mins}m`
    return `${mins}m`
  } catch {
    return 'N/A'
  }
}

export default function PoiTablePage() {
  const [devices, setDevices] = useState<Device[]>([])
  const [deviceIds, setDeviceIds] = useState<string[]>([])
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [events, setEvents] = useState<PoiEvent[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)
  const [search, setSearch] = useState('')

  useEffect(() => {
    getDevices()
      .then((data: any) => setDevices(data.devices || []))
      .catch(() => {})

    const now = new Date()
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000)
    const format = (d: Date) => d.toISOString().slice(0, 16)
    setFromDate(format(yesterday))
    setToDate(format(now))
  }, [])

  const toggleDevice = (id: string) => {
    setDeviceIds(prev =>
      prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]
    )
  }

  const handleFetch = async () => {
    if (deviceIds.length === 0 || !fromDate || !toDate) {
      setError('Please select at least one vehicle and date range')
      return
    }
    setLoading(true)
    setError('')
    try {
      const from = new Date(fromDate).toISOString()
      const to = new Date(toDate).toISOString()
      const params = new URLSearchParams()
      deviceIds.forEach(id => params.append('deviceId', id))
      params.append('from', from)
      params.append('to', to)
      const { data } = await apiClient.get(`${FLEET_URLS.poi}?${params.toString()}`)
      setEvents(data.events || [])
      setSearched(true)
    } catch (err) {
      setError(normalizeError(err))
    } finally {
      setLoading(false)
    }
  }

  const filtered = events.filter(e =>
    e.geofenceName.toLowerCase().includes(search.toLowerCase()) ||
    e.deviceName.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-2 h-8 bg-purple-600 rounded-full" />
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">POI Visit Log</h1>
        </div>
        <p className="text-gray-400 text-sm ml-5">
          Track when vehicles entered and exited geofence locations
        </p>
      </div>

      {/* Filter Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
            <span>⚠️</span> {error}
          </div>
        )}
        <div className="flex gap-6 flex-wrap">
          {/* Vehicle Multi-select */}
          <div className="flex flex-col gap-1.5 flex-1 min-w-64">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Vehicles
              <span className="ml-2 text-purple-500 font-normal normal-case">
                {deviceIds.length > 0 ? `${deviceIds.length} selected` : 'select one or more'}
              </span>
            </label>
            <div className="border border-gray-200 rounded-xl bg-gray-50 max-h-44 overflow-y-auto p-2 space-y-1">
              {devices.map((d) => (
                <label
                  key={d.id}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors text-sm ${
                    deviceIds.includes(String(d.id))
                      ? 'bg-purple-50 text-purple-700'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={deviceIds.includes(String(d.id))}
                    onChange={() => toggleDevice(String(d.id))}
                    className="accent-purple-600"
                  />
                  <span className="truncate">{d.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Date + Button */}
          <div className="flex flex-col gap-4 justify-between">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">From</label>
              <input
                type="datetime-local"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">To</label>
              <input
                type="datetime-local"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50"
              />
            </div>
            <button
              onClick={handleFetch}
              disabled={loading}
              className="px-7 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-semibold hover:bg-purple-700 disabled:opacity-50 transition-all shadow-sm flex items-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Loading...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Get POI Visits
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {searched && (
        <>
          {/* Summary + Search */}
          <div className="flex items-center justify-between mb-4 gap-4 flex-wrap">
            <div className="flex gap-4">
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-5 py-3">
                <p className="text-xs text-gray-400">Total Visits</p>
                <p className="font-black text-2xl text-purple-600">{events.length}</p>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-5 py-3">
                <p className="text-xs text-gray-400">Complete Pairs</p>
                <p className="font-black text-2xl text-emerald-600">
                  {events.filter(e => e.enterTime !== 'N/A' && e.exitTime !== 'N/A').length}
                </p>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-5 py-3">
                <p className="text-xs text-gray-400">Incomplete</p>
                <p className="font-black text-2xl text-orange-500">
                  {events.filter(e => e.enterTime === 'N/A' || e.exitTime === 'N/A').length}
                </p>
              </div>
            </div>
            <input
              type="text"
              placeholder="Search geofence or vehicle..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white w-64"
            />
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {filtered.length === 0 ? (
              <div className="p-16 text-center">
                <div className="text-5xl mb-4">📍</div>
                <p className="font-semibold text-gray-600">No POI visits found</p>
                <p className="text-gray-400 text-sm mt-1">
                  No geofence enter/exit events for the selected vehicles and date range.
                </p>
              </div>
            ) : (
              <>
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">#</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Vehicle</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Location</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Enter Time</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Exit Time</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Duration</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Map</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filtered.map((event, index) => {
                      const isComplete = event.enterTime !== 'N/A' && event.exitTime !== 'N/A'
                      const duration = formatDuration(event.enterTime, event.exitTime)
                      return (
                        <tr key={index} className="hover:bg-purple-50/30 transition-colors">
                          <td className="px-6 py-3.5 text-gray-300 text-xs font-mono">
                            {String(index + 1).padStart(2, '0')}
                          </td>
                          <td className="px-6 py-3.5">
                            <span className="text-xs font-semibold text-gray-800 bg-gray-100 px-2.5 py-1 rounded-lg">
                              {event.deviceName}
                            </span>
                          </td>
                          <td className="px-6 py-3.5">
                            <span className="text-xs font-medium text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg">
                              📍 {event.geofenceName}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-xs text-gray-600">
                            {event.enterTime === 'N/A' ? (
                              <span className="text-gray-300">N/A</span>
                            ) : (
                              <div className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                                {new Date(event.enterTime).toLocaleString()}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-3.5 text-xs text-gray-600">
                            {event.exitTime === 'N/A' ? (
                              <span className="text-gray-300">N/A</span>
                            ) : (
                              <div className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-red-400 shrink-0" />
                                {new Date(event.exitTime).toLocaleString()}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-3.5">
                            {duration === 'N/A' ? (
                              <span className="text-gray-300 text-xs">N/A</span>
                            ) : (
                              <span className="px-2.5 py-1 bg-purple-100 text-purple-700 rounded-lg text-xs font-bold">
                                {duration}
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-3.5">
                            {event.enterLat !== 'N/A' ? (
                              <a
                                href={`https://www.google.com/maps?q=${event.enterLat},${event.enterLng}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-500 hover:text-blue-700 text-xs hover:underline"
                              >
                                🗺️ View
                              </a>
                            ) : event.exitLat !== 'N/A' ? (
                              <a
                                href={`https://www.google.com/maps?q=${event.exitLat},${event.exitLng}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-500 hover:text-blue-700 text-xs hover:underline"
                              >
                                🗺️ View
                              </a>
                            ) : (
                              <span className="text-gray-300 text-xs">N/A</span>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
                <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                  <span>Showing {filtered.length} of {events.length} visits</span>
                  <span className="text-purple-500 font-medium">POI Visit Log</span>
                </div>
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}
