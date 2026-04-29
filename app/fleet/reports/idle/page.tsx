'use client'

import { useState, useEffect } from 'react'
import { getDevices } from '@/endpoints/fleet/dashboard'
import { Device } from '@/types/fleet'
import { apiClient } from '@/lib/http/client'
import { normalizeError } from '@/lib/http/errors'
import { FLEET_URLS } from '@/endpoints/urls/fleet'

interface IdleStop {
  deviceId: number
  startTime: string
  endTime: string
  duration: number
  latitude: number
  longitude: number
  address: string
  spentFuel: number | string
  startFuel: number
  endFuel: number
}

const formatDuration = (seconds: number) => {
  const hrs = Math.floor(seconds / 3600)
  const mins = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  if (hrs > 0) return `${hrs}h ${mins}m`
  if (mins > 0) return `${mins}m ${secs}s`
  return `${secs}s`
}

export default function IdleReportPage() {
  const [devices, setDevices] = useState<Device[]>([])
  const [deviceIds, setDeviceIds] = useState<string[]>([])
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [stops, setStops] = useState<IdleStop[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)
  const [sortBy, setSortBy] = useState<'time' | 'duration'>('time')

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

  const getDeviceName = (deviceId: number) => {
    return devices.find(d => d.id === deviceId)?.name || `Device ${deviceId}`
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

      const { data } = await apiClient.get(`${FLEET_URLS.idle}?${params.toString()}`)
      setStops(data.stops || [])
      setSearched(true)
    } catch (err) {
      setError(normalizeError(err))
    } finally {
      setLoading(false)
    }
  }

  const sortedStops = [...stops].sort((a, b) => {
    if (sortBy === 'duration') return b.duration - a.duration
    return new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  })

  const totalIdleTime = stops.reduce((sum, s) => sum + s.duration, 0)
  const longestIdle = stops.length > 0 ? Math.max(...stops.map(s => s.duration)) : 0
  const avgIdle = stops.length > 0 ? Math.round(totalIdleTime / stops.length) : 0

  // Group stops by vehicle for summary
  const stopsByVehicle = stops.reduce((acc, stop) => {
    const name = getDeviceName(stop.deviceId)
    if (!acc[name]) acc[name] = 0
    acc[name]++
    return acc
  }, {} as Record<string, number>)

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-2 h-8 bg-amber-500 rounded-full" />
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Idle Report</h1>
        </div>
        <p className="text-gray-400 text-sm ml-5">
          Detect idle periods — engine running but vehicle not moving (min 3 minutes)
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
              <span className="ml-2 text-blue-500 font-normal normal-case">
                {deviceIds.length > 0 ? `${deviceIds.length} selected` : 'select one or more'}
              </span>
            </label>
            <div className="border border-gray-200 rounded-xl bg-gray-50 max-h-44 overflow-y-auto p-2 space-y-1">
              {devices.map((d) => (
                <label
                  key={d.id}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors text-sm ${
                    deviceIds.includes(String(d.id))
                      ? 'bg-blue-50 text-blue-700'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={deviceIds.includes(String(d.id))}
                    onChange={() => toggleDevice(String(d.id))}
                    className="accent-blue-600"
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
                className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">To</label>
              <input
                type="datetime-local"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
              />
            </div>
            <button
              onClick={handleFetch}
              disabled={loading}
              className="px-7 py-2.5 bg-amber-500 text-white rounded-xl text-sm font-semibold hover:bg-amber-600 disabled:opacity-50 transition-all shadow-sm flex items-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Analyzing...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  Get Idle Report
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {searched && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-amber-50 rounded-full -translate-y-6 translate-x-6" />
              <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-2">Total Idle Stops</p>
              <p className="font-black text-3xl text-amber-500">{stops.length}</p>
              <p className="text-xs text-gray-400 mt-1">≥ 3 minutes each</p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-red-50 rounded-full -translate-y-6 translate-x-6" />
              <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-2">Total Idle Time</p>
              <p className="font-black text-2xl text-red-500">{formatDuration(totalIdleTime)}</p>
              <p className="text-xs text-gray-400 mt-1">engine running, not moving</p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-orange-50 rounded-full -translate-y-6 translate-x-6" />
              <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-2">Longest Idle</p>
              <p className="font-black text-2xl text-orange-500">{formatDuration(longestIdle)}</p>
              <p className="text-xs text-gray-400 mt-1">single idle period</p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-blue-50 rounded-full -translate-y-6 translate-x-6" />
              <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-2">Avg Idle Duration</p>
              <p className="font-black text-2xl text-blue-500">{formatDuration(avgIdle)}</p>
              <p className="text-xs text-gray-400 mt-1">per stop</p>
            </div>
          </div>

          {/* Per Vehicle Breakdown — only shown when multiple vehicles selected */}
          {Object.keys(stopsByVehicle).length > 1 && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6">
              <h3 className="font-bold text-gray-900 text-sm mb-4">Stops Per Vehicle</h3>
              <div className="flex flex-wrap gap-3">
                {Object.entries(stopsByVehicle).map(([name, count]) => (
                  <div key={name} className="flex items-center gap-2 bg-amber-50 border border-amber-100 rounded-xl px-4 py-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                    <span className="text-sm font-medium text-gray-700 truncate max-w-48">{name}</span>
                    <span className="text-xs font-bold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">
                      {count} stops
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Table */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {stops.length === 0 ? (
              <div className="p-16 text-center">
                <div className="text-5xl mb-4">✅</div>
                <p className="font-semibold text-gray-700">No idle periods detected!</p>
                <p className="text-gray-400 text-sm mt-1">
                  No engine idling found for the selected vehicles in this date range.
                </p>
              </div>
            ) : (
              <>
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                  <div>
                    <h2 className="font-bold text-gray-900">Idle Periods</h2>
                    <p className="text-xs text-gray-400 mt-0.5">{stops.length} stops detected</p>
                  </div>
                  <div className="flex bg-gray-100 rounded-xl p-1 text-xs">
                    <button
                      onClick={() => setSortBy('time')}
                      className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                        sortBy === 'time'
                          ? 'bg-white text-gray-900 shadow-sm'
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      By Time
                    </button>
                    <button
                      onClick={() => setSortBy('duration')}
                      className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                        sortBy === 'duration'
                          ? 'bg-white text-gray-900 shadow-sm'
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      By Duration
                    </button>
                  </div>
                </div>

                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">#</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Vehicle</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Start Time</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">End Time</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Duration</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Fuel Used</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Location</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {sortedStops.map((stop, index) => {
                      const isLong = stop.duration > 3600
                      const isMedium = stop.duration > 1800
                      return (
                        <tr key={index} className={`transition-colors ${
                          isLong ? 'hover:bg-red-50/50' :
                          isMedium ? 'hover:bg-orange-50/50' :
                          'hover:bg-amber-50/30'
                        }`}>
                          <td className="px-6 py-3.5 text-gray-300 text-xs font-mono">
                            {String(index + 1).padStart(2, '0')}
                          </td>
                          <td className="px-6 py-3.5">
                            <span className="text-xs font-semibold text-gray-800 bg-gray-100 px-2.5 py-1 rounded-lg">
                              {getDeviceName(stop.deviceId)}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-gray-600 text-xs">
                            <div className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                              {new Date(stop.startTime).toLocaleString()}
                            </div>
                          </td>
                          <td className="px-6 py-3.5 text-gray-600 text-xs">
                            {new Date(stop.endTime).toLocaleString()}
                          </td>
                          <td className="px-6 py-3.5">
                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                              isLong ? 'bg-red-100 text-red-700' :
                              isMedium ? 'bg-orange-100 text-orange-700' :
                              'bg-amber-100 text-amber-700'
                            }`}>
                              {formatDuration(stop.duration)}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-xs">
                            {stop.spentFuel === 'N/A' || stop.spentFuel === 0 ? (
                              <span className="text-gray-300">N/A</span>
                            ) : (
                              <span className="text-blue-600 font-medium">{stop.spentFuel} L</span>
                            )}
                          </td>
                          <td className="px-6 py-3.5 text-xs">
                            <a
                              href={`https://www.google.com/maps?q=${stop.latitude},${stop.longitude}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-500 hover:text-blue-700 hover:underline flex items-center gap-1 max-w-xs truncate"
                              title={stop.address}
                            >
                              📍 {stop.address || `${stop.latitude?.toFixed(4)}, ${stop.longitude?.toFixed(4)}`}
                            </a>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>

                <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                  <span>{stops.length} idle stops total</span>
                  <span>Total idle time: <span className="font-semibold text-amber-600">{formatDuration(totalIdleTime)}</span></span>
                </div>
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}
