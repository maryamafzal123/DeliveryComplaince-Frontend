'use client'

import { useState, useEffect } from 'react'
import { getDevices } from '@/endpoints/fleet/dashboard'
import { getDriverSafety } from '@/endpoints/fleet/reports'
import { Device } from '@/types/fleet'

interface SafetyEvent {
  id: number
  deviceId: number
  positionId: number
  serverTime: string
  latitude: number
  longitude: number
  type: string
}

interface SafetyCounter {
  hardAcceleration: number
  hardBraking: number
  hardCornering: number
  idleOn: number
  deviceOverspeed: number
}

interface SafetyData {
  deviceName: string
  totalKm: number
  speedLimit: number
  safetyScore: number
  scoreGrade: string
  counter: SafetyCounter
  events: SafetyEvent[]
}

// Grade color config
const gradeConfig: Record<string, { bg: string; text: string; border: string; label: string }> = {
  A: { bg: 'bg-emerald-500', text: 'text-emerald-500', border: 'border-emerald-200', label: 'Excellent' },
  B: { bg: 'bg-blue-500', text: 'text-blue-500', border: 'border-blue-200', label: 'Good' },
  C: { bg: 'bg-yellow-500', text: 'text-yellow-500', border: 'border-yellow-200', label: 'Average' },
  D: { bg: 'bg-orange-500', text: 'text-orange-500', border: 'border-orange-200', label: 'Poor' },
  F: { bg: 'bg-red-500', text: 'text-red-500', border: 'border-red-200', label: 'Dangerous' },
}

// Event type config
const eventConfig: Record<string, { label: string; icon: string; color: string; bg: string }> = {
  hardAcceleration: { label: 'Hard Acceleration', icon: '🚀', color: 'text-orange-600', bg: 'bg-orange-50' },
  hardBraking:      { label: 'Hard Braking',      icon: '🛑', color: 'text-red-600',    bg: 'bg-red-50' },
  hardCornering:    { label: 'Hard Cornering',     icon: '🔄', color: 'text-purple-600', bg: 'bg-purple-50' },
  idleOn:           { label: 'Idle On',            icon: '⏸️', color: 'text-blue-600',   bg: 'bg-blue-50' },
  idleOff:          { label: 'Idle Off',           icon: '▶️', color: 'text-gray-600',   bg: 'bg-gray-50' },
  deviceOverspeed:  { label: 'Overspeed',          icon: '⚡', color: 'text-yellow-600', bg: 'bg-yellow-50' },
}

// Score ring component
const ScoreRing = ({ score, grade }: { score: number; grade: string }) => {
  const config = gradeConfig[grade] || gradeConfig['F']
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const strokeDash = (score / 100) * circumference

  return (
    <div className="relative flex items-center justify-center w-40 h-40">
      <svg className="w-40 h-40 -rotate-90" viewBox="0 0 140 140">
        {/* Background ring */}
        <circle cx="70" cy="70" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="12" />
        {/* Score ring */}
        <circle
          cx="70" cy="70" r={radius}
          fill="none"
          stroke={
            grade === 'A' ? '#10b981' :
            grade === 'B' ? '#3b82f6' :
            grade === 'C' ? '#eab308' :
            grade === 'D' ? '#f97316' : '#ef4444'
          }
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${strokeDash} ${circumference}`}
          className="transition-all duration-1000"
        />
      </svg>
      <div className="absolute text-center">
        <p className={`text-4xl font-black ${config.text}`}>{score}</p>
        <p className="text-xs text-gray-400 font-medium">/ 100</p>
      </div>
    </div>
  )
}

// Stat bar component
const StatBar = ({
  label, icon, value, max, color, bg
}: {
  label: string; icon: string; value: number; max: number; color: string; bg: string
}) => {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0
  return (
    <div className="flex items-center gap-4">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0 ${bg}`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-medium text-gray-600">{label}</span>
          <span className={`text-xs font-bold ${color}`}>{value}</span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${
              color.includes('red') ? 'bg-red-500' :
              color.includes('orange') ? 'bg-orange-500' :
              color.includes('purple') ? 'bg-purple-500' :
              color.includes('blue') ? 'bg-blue-500' :
              color.includes('yellow') ? 'bg-yellow-500' : 'bg-gray-400'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  )
}

export default function DriverSafetyPage() {
  const [devices, setDevices] = useState<Device[]>([])
  const [deviceId, setDeviceId] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [safetyData, setSafetyData] = useState<SafetyData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)
  const [activeTab, setActiveTab] = useState<'all' | 'violations'>('all')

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
      const data = await getDriverSafety(Number(deviceId), from, to) as any
      setSafetyData(data)
      setSearched(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch driver safety data')
    } finally {
      setLoading(false)
    }
  }

  const grade = safetyData?.scoreGrade || 'F'
  const gradeConf = gradeConfig[grade] || gradeConfig['F']

  const maxEventCount = safetyData
    ? Math.max(
        safetyData.counter.hardAcceleration,
        safetyData.counter.hardBraking,
        safetyData.counter.hardCornering,
        safetyData.counter.idleOn,
        safetyData.counter.deviceOverspeed,
        1
      )
    : 1

  const filteredEvents = safetyData?.events.filter(e =>
    activeTab === 'all' ? true : e.type !== 'idleOff'
  ) || []

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-2 h-8 bg-blue-600 rounded-full" />
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Driver Safety</h1>
        </div>
        <p className="text-gray-400 text-sm ml-5">Analyze driving behavior and calculate safety score</p>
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
                Analyzing...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Analyze
              </>
            )}
          </button>
        </div>
      </div>

      {searched && safetyData && (
        <>
          {/* Score + Stats Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">

            {/* Score Card */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col items-center justify-center">
              <ScoreRing score={safetyData.safetyScore} grade={grade} />
              <div className="mt-4 text-center">
                <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-bold ${gradeConf.bg} text-white`}>
                  Grade {grade} — {gradeConf.label}
                </span>
                <p className="text-xs text-gray-400 mt-2">{safetyData.totalKm} km driven</p>
              </div>
            </div>

            {/* Events Breakdown */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 lg:col-span-2">
              <h3 className="font-bold text-gray-900 mb-5">Event Breakdown</h3>
              <div className="space-y-4">
                <StatBar
                  label="Hard Braking"
                  icon="🛑"
                  value={safetyData.counter.hardBraking}
                  max={maxEventCount}
                  color="text-red-600"
                  bg="bg-red-50"
                />
                <StatBar
                  label="Hard Acceleration"
                  icon="🚀"
                  value={safetyData.counter.hardAcceleration}
                  max={maxEventCount}
                  color="text-orange-600"
                  bg="bg-orange-50"
                />
                <StatBar
                  label="Hard Cornering"
                  icon="🔄"
                  value={safetyData.counter.hardCornering}
                  max={maxEventCount}
                  color="text-purple-600"
                  bg="bg-purple-50"
                />
                <StatBar
                  label="Overspeed Events"
                  icon="⚡"
                  value={safetyData.counter.deviceOverspeed}
                  max={maxEventCount}
                  color="text-yellow-600"
                  bg="bg-yellow-50"
                />
                <StatBar
                  label="Idle Events"
                  icon="⏸️"
                  value={safetyData.counter.idleOn}
                  max={maxEventCount}
                  color="text-blue-600"
                  bg="bg-blue-50"
                />
              </div>
            </div>
          </div>

          {/* Summary Info Bar */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6">
            <div className="flex flex-wrap gap-6 items-center">
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Vehicle</p>
                <p className="font-semibold text-gray-900 text-sm">{safetyData.deviceName}</p>
              </div>
              <div className="w-px h-8 bg-gray-100" />
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Distance</p>
                <p className="font-semibold text-gray-900 text-sm">{safetyData.totalKm} km</p>
              </div>
              <div className="w-px h-8 bg-gray-100" />
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Speed Limit</p>
                <p className="font-semibold text-gray-900 text-sm">{safetyData.speedLimit} km/h</p>
              </div>
              <div className="w-px h-8 bg-gray-100" />
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Total Events</p>
                <p className="font-semibold text-gray-900 text-sm">{safetyData.events.length}</p>
              </div>
              <div className="w-px h-8 bg-gray-100" />
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Safety Score</p>
                <p className={`font-bold text-sm ${gradeConf.text}`}>
                  {safetyData.safetyScore}/100 (Grade {grade})
                </p>
              </div>
            </div>
          </div>

          {/* Events Table */}
          {safetyData.events.length > 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-gray-900">Safety Events Log</h2>
                  <p className="text-xs text-gray-400 mt-0.5">{safetyData.events.length} events recorded</p>
                </div>
                {/* Tabs */}
                <div className="flex bg-gray-100 rounded-xl p-1 text-xs">
                  <button
                    onClick={() => setActiveTab('all')}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                      activeTab === 'all'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    All Events
                  </button>
                  <button
                    onClick={() => setActiveTab('violations')}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                      activeTab === 'violations'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Violations Only
                  </button>
                </div>
              </div>

              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">#</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Event Type</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Time</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Location</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredEvents.slice(0, 100).map((event, index) => {
                    const conf = eventConfig[event.type] || {
                      label: event.type,
                      icon: '📌',
                      color: 'text-gray-600',
                      bg: 'bg-gray-50'
                    }
                    return (
                      <tr key={event.id} className="hover:bg-gray-50/80 transition-colors">
                        <td className="px-6 py-3.5 text-gray-300 text-xs font-mono">
                          {String(index + 1).padStart(2, '0')}
                        </td>
                        <td className="px-6 py-3.5">
                          <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg text-xs font-semibold ${conf.bg} ${conf.color}`}>
                            {conf.icon} {conf.label}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-gray-600 text-xs">
                          {new Date(event.serverTime).toLocaleString()}
                        </td>
                        <td className="px-6 py-3.5">
                          <a
                            href={`https://www.google.com/maps?q=${event.latitude},${event.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-500 hover:text-blue-700 text-xs font-medium hover:underline"
                          >
                            📍 {event.latitude.toFixed(4)}, {event.longitude.toFixed(4)}
                          </a>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>

              {filteredEvents.length > 100 && (
                <div className="px-6 py-3 text-xs text-gray-400 bg-gray-50 border-t border-gray-100 text-center">
                  Showing 100 of {filteredEvents.length} events
                </div>
              )}

              {filteredEvents.length === 0 && (
                <div className="p-12 text-center text-gray-400">
                  No events found for this filter.
                </div>
              )}
            </div>
          ) : (
            <div className="bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 rounded-2xl p-8 text-center">
              <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-7 h-7 text-emerald-600" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-emerald-800 font-bold text-lg">Perfect driving!</p>
              <p className="text-emerald-600 text-sm mt-1">No safety events detected for this vehicle.</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
