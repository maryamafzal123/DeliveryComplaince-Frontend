'use client'

import { useState, useEffect } from 'react'
import { getDevices } from '@/endpoints/fleet/dashboard'
import { getOverspeed } from '@/endpoints/fleet/reports'
import { Device, Violation } from '@/types/fleet'

export default function OverspeedReportPage() {
  const [devices, setDevices] = useState<Device[]>([])
  const [deviceId, setDeviceId] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [speedLimit, setSpeedLimit] = useState('')
  const [violations, setViolations] = useState<Violation[]>([])
  const [deviceName, setDeviceName] = useState('')
  const [appliedSpeedLimit, setAppliedSpeedLimit] = useState(0)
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
      const limit = speedLimit ? Number(speedLimit) : undefined
      const data = await getOverspeed(Number(deviceId), from, to, limit) as any
      setViolations(data.violations || [])
      setDeviceName(data.deviceName || '')
      setAppliedSpeedLimit(data.speedLimit || 0)
      setSearched(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch overspeed data')
    } finally {
      setLoading(false)
    }
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const hrs = Math.floor(mins / 60)
    const remainMins = mins % 60
    if (hrs > 0) return `${hrs}h ${remainMins}m`
    if (mins > 0) return `${mins}m ${seconds % 60}s`
    return `${seconds}s`
  }

  const formatDistance = (meters: number) => {
    if (meters >= 1000) return `${(meters / 1000).toFixed(2)} km`
    return `${meters} m`
  }

  const getSeverityColor = (maxSpeed: number, limit: number) => {
    const ratio = maxSpeed / limit
    if (ratio >= 1.5) return 'bg-red-100 text-red-700'
    if (ratio >= 1.25) return 'bg-orange-100 text-orange-700'
    return 'bg-yellow-100 text-yellow-700'
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Overspeed Report</h1>
        <p className="text-gray-500 text-sm mt-1">Detect speed violations for a vehicle in a date range</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-6">
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}
        <div className="flex gap-4 items-end flex-wrap">

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Vehicle</label>
            <select
              value={deviceId}
              onChange={(e) => setDeviceId(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 w-56"
            >
              <option value="">Select vehicle...</option>
              {devices.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">From Date</label>
            <input
              type="datetime-local"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">To Date</label>
            <input
              type="datetime-local"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">
              Speed Limit (km/h)
              <span className="text-gray-400 font-normal ml-1">optional</span>
            </label>
            <input
              type="number"
              value={speedLimit}
              onChange={(e) => setSpeedLimit(e.target.value)}
              placeholder="Auto-detect"
              min={1}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 w-36"
            />
          </div>

          <button
            onClick={handleFetch}
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Loading...' : 'Get Violations'}
          </button>
        </div>
      </div>

      {searched && (
        <>
          <div className="flex items-center gap-6 mb-4">
            <div className="bg-white rounded-xl border border-gray-200 px-5 py-3 shadow-sm">
              <p className="text-xs text-gray-500">Vehicle</p>
              <p className="font-semibold text-gray-900 text-sm">{deviceName || '—'}</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 px-5 py-3 shadow-sm">
              <p className="text-xs text-gray-500">Speed Limit Applied</p>
              <p className="font-semibold text-gray-900 text-sm">{appliedSpeedLimit} km/h</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 px-5 py-3 shadow-sm">
              <p className="text-xs text-gray-500">Total Violations</p>
              <p className="font-semibold text-red-600 text-sm">{violations.length}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            {violations.length === 0 ? (
              <div className="p-12 text-center text-gray-400">
                No speed violations found for this vehicle in the selected range.
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-6 py-3 font-semibold text-gray-600">#</th>
                    <th className="text-left px-6 py-3 font-semibold text-gray-600">Start Time</th>
                    <th className="text-left px-6 py-3 font-semibold text-gray-600">End Time</th>
                    <th className="text-left px-6 py-3 font-semibold text-gray-600">Duration</th>
                    <th className="text-left px-6 py-3 font-semibold text-gray-600">Distance</th>
                    <th className="text-left px-6 py-3 font-semibold text-gray-600">Max Speed</th>
                    <th className="text-left px-6 py-3 font-semibold text-gray-600">Speed Limit</th>
                    <th className="text-left px-6 py-3 font-semibold text-gray-600">Location</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {violations.map((v, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-gray-400 text-xs">{index + 1}</td>
                      <td className="px-6 py-4 text-gray-600">
                        {new Date(v.startTime).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {new Date(v.endTime).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {formatDuration(v.duration)}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {formatDistance(v.distance)}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getSeverityColor(v.maxSpeed, v.speedLimit)}`}>
                          {v.maxSpeed} km/h
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {v.speedLimit} km/h
                      </td>
                      <td className="px-6 py-4 text-gray-500 text-xs">
                        <a
                          href={`https://www.google.com/maps?q=${v.startLat},${v.startLng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {v.startLat.toFixed(4)}, {v.startLng.toFixed(4)}
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  )
}
