'use client'

import { useState, useEffect } from 'react'
import { getDevices } from '@/endpoints/fleet/dashboard'
import { getMovement } from '@/endpoints/fleet/reports'
import { Device } from '@/types/fleet'

interface Movement {
  startTime: string
  endTime: string
  duration: number  // seconds
}

export default function MovementReportPage() {
  const [devices, setDevices] = useState<Device[]>([])
  const [deviceId, setDeviceId] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [movements, setMovements] = useState<Movement[]>([])
  const [deviceName, setDeviceName] = useState('')
  const [totalDuration, setTotalDuration] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)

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

  const handleFetch = async () => {
    if (!deviceId || !fromDate || !toDate) {
      setError('Please select a vehicle and date range')
      return
    }
    setLoading(true)
    setError('')
    try {
      const from = new Date(fromDate).toISOString()
      const to = new Date(toDate).toISOString()
      const data = await getMovement(Number(deviceId), from, to) as any
      setMovements(data.movements || [])
      setDeviceName(data.deviceName || '')
      setTotalDuration(data.totalDuration || 0)
      setSearched(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch movement data')
    } finally {
      setLoading(false)
    }
  }

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`
    if (mins > 0) return `${mins}m ${secs}s`
    return `${secs}s`
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-2 h-8 bg-blue-600 rounded-full" />
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Movement Report</h1>
        </div>
        <p className="text-gray-400 text-sm ml-5">
          Detect periods when vehicle was physically moving with ignition on
        </p>
      </div>

      {/* Filter Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
            <span>⚠️</span> {error}
          </div>
        )}
        <div className="flex gap-4 items-end flex-wrap">

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Vehicle</label>
            <select
              value={deviceId}
              onChange={(e) => setDeviceId(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 w-60"
            >
              <option value="">Select vehicle...</option>
              {devices.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>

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
            className="px-7 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-all shadow-sm shadow-blue-200 flex items-center gap-2"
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
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Get Movements
              </>
            )}
          </button>
        </div>
      </div>

      {/* Results */}
      {searched && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-2">Vehicle</p>
              <p className="font-bold text-gray-900 text-sm truncate">{deviceName || '—'}</p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-blue-50 rounded-full -translate-y-6 translate-x-6" />
              <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-2">Total Movements</p>
              <p className="font-black text-3xl text-blue-600">{movements.length}</p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-50 rounded-full -translate-y-6 translate-x-6" />
              <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-2">Total Active Time</p>
              <p className="font-black text-2xl text-emerald-600">{formatDuration(totalDuration)}</p>
            </div>
          </div>

          {/* Movements Table */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {movements.length === 0 ? (
              <div className="p-16 text-center">
                <div className="text-5xl mb-4">🚗</div>
                <p className="font-semibold text-gray-600">No movement data found</p>
                <p className="text-gray-400 text-sm mt-1">
                  This vehicle may not have motion/ignition sensors or had no movement in this range.
                </p>
              </div>
            ) : (
              <>
                <div className="px-6 py-4 border-b border-gray-100">
                  <h2 className="font-bold text-gray-900">Movement Periods</h2>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Detected when motion=true AND ignition=true
                  </p>
                </div>
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">#</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Start Time</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">End Time</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {movements.map((movement, index) => (
                      <tr key={index} className="hover:bg-blue-50/40 transition-colors">
                        <td className="px-6 py-3.5 text-gray-300 text-xs font-mono">
                          {String(index + 1).padStart(2, '0')}
                        </td>
                        <td className="px-6 py-3.5 text-gray-600 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                            {new Date(movement.startTime).toLocaleString()}
                          </div>
                        </td>
                        <td className="px-6 py-3.5 text-gray-600 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-red-400 shrink-0" />
                            {new Date(movement.endTime).toLocaleString()}
                          </div>
                        </td>
                        <td className="px-6 py-3.5">
                          <span className="px-2.5 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-semibold">
                            {formatDuration(movement.duration)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}
