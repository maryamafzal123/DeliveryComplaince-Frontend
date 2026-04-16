'use client'
import { fleetAPI } from '@/endpoints/fleet'
import { Trip } from '@/types/fleet'
import { useState } from 'react'

export default function TripReportPage() {
  const [deviceId, setDeviceId] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)

  const handleFetch = async () => {
    if (!deviceId || !fromDate || !toDate) {
      setError('Please fill in all fields')
      return
    }
    setLoading(true)
    setError('')
    try {
      const from = new Date(fromDate).toISOString()
      const to = new Date(toDate).toISOString()
      const data = await fleetAPI.getTrips(Number(deviceId), from, to)
      setTrips(data.trips || [])
      setSearched(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch trips')
    } finally {
      setLoading(false)
    }
  }

  const formatDuration = (ms: number) => {
    const mins = Math.floor(ms / 60000)
    const hrs = Math.floor(mins / 60)
    const remainMins = mins % 60
    if (hrs > 0) return `${hrs}h ${remainMins}m`
    return `${mins}m`
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Trip Report</h1>
        <p className="text-gray-500 text-sm mt-1">View vehicle trips in a date range</p>
      </div>

      {/* Filter Form */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-6">
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}
        <div className="flex gap-4 items-end flex-wrap">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Device ID</label>
            <input
              type="number"
              placeholder="e.g. 1057"
              value={deviceId}
              onChange={(e) => setDeviceId(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 w-40"
            />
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
          <button
            onClick={handleFetch}
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm text-gray-900 font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Loading...' : 'Get Trips'}
          </button>
        </div>
      </div>

      {/* Results */}
      {searched && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          {trips.length === 0 ? (
            <div className="p-12 text-center text-gray-400">No trips found.</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Vehicle</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Start Time</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">End Time</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Duration</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Distance</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Avg Speed</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Max Speed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {trips.map((trip, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">{trip.deviceName}</td>
                    <td className="px-6 py-4 text-gray-600">
                      {new Date(trip.startTime).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {new Date(trip.endTime).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {formatDuration(trip.duration)}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {(trip.distance / 1000).toFixed(2)} km
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {Math.round(trip.averageSpeed * 1.852)} km/h
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {Math.round(trip.maxSpeed * 1.852)} km/h
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  )
}