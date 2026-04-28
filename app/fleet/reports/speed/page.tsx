'use client'

import { useState, useEffect } from 'react'
import { getDevices } from '@/endpoints/fleet/dashboard'
import { getSpeed } from '@/endpoints/fleet/reports'
import { Device } from '@/types/fleet'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts'

interface SpeedPoint {
  deviceTime: string
  speed: number
  latitude: number
  longitude: number
  isViolation: boolean
}

interface SpeedSummary {
  maxSpeed: number
  avgSpeed: number
  totalPoints: number
  violationPoints: number
  violationPercent: number
}

const CustomTooltip = ({ active, payload, label, speedLimit }: any) => {
  if (active && payload && payload.length) {
    const speed = payload[0]?.value
    const isViolation = speed > speedLimit
    return (
      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl px-4 py-3 text-xs">
        <p className="text-gray-400 mb-1 font-medium">
          {new Date(label).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
        <p className={`text-lg font-bold ${isViolation ? 'text-red-400' : 'text-blue-400'}`}>
          {speed} <span className="text-xs font-normal text-gray-500">km/h</span>
        </p>
        {isViolation && (
          <p className="text-red-400 text-xs mt-1">⚠ +{speed - speedLimit} over limit</p>
        )}
      </div>
    )
  }
  return null
}

const formatTime = (value: string) => {
  try {
    return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  } catch {
    return ''
  }
}

// Stat card icons
const SpeedometerIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)
const TruckIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
  </svg>
)
const LimitIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
  </svg>
)
const WarningIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l1.664 1.664M21 21l-1.5-1.5m-5.485-1.242L12 17.25 4.5 21V8.742m.164-4.078a2.15 2.15 0 011.743-1.342 48.507 48.507 0 0111.186 0c1.1.128 1.907 1.077 1.907 2.185V19.5M4.664 4.664L19.5 19.5" />
  </svg>
)

export default function SpeedReportPage() {
  const [devices, setDevices] = useState<Device[]>([])
  const [deviceId, setDeviceId] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [chartData, setChartData] = useState<SpeedPoint[]>([])
  const [allData, setAllData] = useState<SpeedPoint[]>([])
  const [summary, setSummary] = useState<SpeedSummary | null>(null)
  const [deviceName, setDeviceName] = useState('')
  const [speedLimit, setSpeedLimit] = useState(70)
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
      const data = await getSpeed(Number(deviceId), from, to) as any
      const rawData: SpeedPoint[] = data.speedData || []
      const sampled = rawData.length > 500
        ? rawData.filter((_, i) => i % Math.ceil(rawData.length / 500) === 0)
        : rawData
      setChartData(sampled)
      setAllData(rawData)
      setSummary(data.summary || null)
      setDeviceName(data.deviceName || '')
      setSpeedLimit(data.speedLimit || 70)
      setSearched(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch speed data')
    } finally {
      setLoading(false)
    }
  }

  const violationData = allData.filter(p => p.isViolation)

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-2 h-8 bg-blue-600 rounded-full" />
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Speed Report</h1>
        </div>
        <p className="text-gray-400 text-sm ml-5">Analyze vehicle speed patterns and detect violations</p>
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
              className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 w-60 transition-all"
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
              className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 transition-all"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">To</label>
            <input
              type="datetime-local"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 transition-all"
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
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                Loading...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Analyze
              </>
            )}
          </button>
        </div>
      </div>

      {searched && summary && (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">

            {/* Vehicle */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 col-span-2 lg:col-span-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-gray-500">
                  <TruckIcon />
                </div>
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Vehicle</span>
              </div>
              <p className="font-bold text-gray-900 text-sm leading-tight">{deviceName}</p>
            </div>

            {/* Max Speed */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-red-50 rounded-full -translate-y-8 translate-x-8" />
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center text-red-500">
                  <SpeedometerIcon />
                </div>
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Max Speed</span>
              </div>
              <p className="font-black text-3xl text-red-500 leading-none">
                {summary.maxSpeed}
                <span className="text-sm font-normal text-gray-400 ml-1">km/h</span>
              </p>
            </div>

            {/* Avg Speed */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-blue-50 rounded-full -translate-y-8 translate-x-8" />
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-500">
                  <SpeedometerIcon />
                </div>
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Avg Speed</span>
              </div>
              <p className="font-black text-3xl text-blue-500 leading-none">
                {summary.avgSpeed}
                <span className="text-sm font-normal text-gray-400 ml-1">km/h</span>
              </p>
            </div>

            {/* Violations */}
            <div className={`rounded-2xl border shadow-sm p-5 relative overflow-hidden ${
              summary.violationPoints > 0
                ? 'bg-orange-500 border-orange-400'
                : 'bg-emerald-500 border-emerald-400'
            }`}>
              <div className={`absolute top-0 right-0 w-24 h-24 rounded-full -translate-y-10 translate-x-10 ${
                summary.violationPoints > 0 ? 'bg-orange-400' : 'bg-emerald-400'
              }`} />
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center text-white">
                  <WarningIcon />
                </div>
                <span className="text-xs font-semibold text-white/80 uppercase tracking-wide">Violations</span>
              </div>
              <p className="font-black text-3xl text-white leading-none">
                {summary.violationPoints}
                <span className="text-sm font-normal text-white/70 ml-1">({summary.violationPercent}%)</span>
              </p>
              <p className="text-white/70 text-xs mt-1">
                {summary.violationPoints > 0 ? `Above ${speedLimit} km/h limit` : 'All clear! ✓'}
              </p>
            </div>
          </div>

          {/* Chart Card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-bold text-gray-900 text-lg">Speed Over Time</h2>
                <p className="text-gray-400 text-xs mt-0.5">{summary.totalPoints} GPS data points</p>
              </div>
              <div className="flex items-center gap-5 text-xs text-gray-400">
                <span className="flex items-center gap-2">
                  <span className="w-6 h-0.5 bg-blue-500 inline-block rounded-full"></span>
                  Speed
                </span>
                <span className="flex items-center gap-2">
                  <span className="w-6 border-t-2 border-dashed border-red-400 inline-block"></span>
                  {speedLimit} km/h limit
                </span>
                {summary.violationPoints > 0 && (
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-red-500 inline-block"></span>
                    Violation
                  </span>
                )}
              </div>
            </div>

            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="speedGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />

                <XAxis
                  dataKey="deviceTime"
                  tickFormatter={formatTime}
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  tickLine={false}
                  axisLine={false}
                  interval="preserveStartEnd"
                />

                <YAxis
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${v}`}
                  width={35}
                />

                <Tooltip content={<CustomTooltip speedLimit={speedLimit} />} />

                <ReferenceLine
                  y={speedLimit}
                  stroke="#ef4444"
                  strokeDasharray="6 3"
                  strokeWidth={1.5}
                  label={{
                    value: `${speedLimit} km/h`,
                    position: 'insideTopRight',
                    style: { fontSize: 10, fill: '#ef4444', fontWeight: 600 }
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="speed"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fill="url(#speedGradient)"
                  dot={(props: any) => {
                    const { cx, cy, payload } = props
                    if (!payload.isViolation) return <g key={`dot-${props.index}`} />
                    return (
                      <circle
                        key={`dot-${props.index}`}
                        cx={cx}
                        cy={cy}
                        r={4}
                        fill="#ef4444"
                        stroke="#fff"
                        strokeWidth={1.5}
                      />
                    )
                  }}
                  activeDot={{ r: 5, fill: '#3b82f6', stroke: '#fff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Violations Table */}
          {violationData.length > 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-gray-900">Violation Details</h2>
                  <p className="text-xs text-gray-400 mt-0.5">{violationData.length} points above {speedLimit} km/h</p>
                </div>
                <span className="px-3 py-1 bg-red-100 text-red-600 text-xs font-semibold rounded-full">
                  {summary.violationPercent}% of trip
                </span>
              </div>
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">#</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Time</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Speed</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Over By</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Location</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {violationData.slice(0, 100).map((point, index) => (
                    <tr key={index} className="hover:bg-red-50/50 transition-colors">
                      <td className="px-6 py-3.5 text-gray-300 text-xs font-mono">{String(index + 1).padStart(2, '0')}</td>
                      <td className="px-6 py-3.5 text-gray-600 text-xs">
                        {new Date(point.deviceTime).toLocaleString()}
                      </td>
                      <td className="px-6 py-3.5">
                        <span className="px-2.5 py-1 bg-red-100 text-red-600 rounded-lg text-xs font-bold">
                          {point.speed} km/h
                        </span>
                      </td>
                      <td className="px-6 py-3.5">
                        <span className="text-red-500 font-semibold text-xs">
                          +{point.speed - speedLimit} km/h
                        </span>
                      </td>
                      <td className="px-6 py-3.5">
                        <a
                          href={`https://www.google.com/maps?q=${point.latitude},${point.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-500 hover:text-blue-700 text-xs font-medium hover:underline flex items-center gap-1"
                        >
                          📍 {point.latitude.toFixed(4)}, {point.longitude.toFixed(4)}
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {violationData.length > 100 && (
                <div className="px-6 py-3 text-xs text-gray-400 bg-gray-50 border-t border-gray-100 text-center">
                  Showing 100 of {violationData.length} violations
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
              <p className="text-emerald-800 font-bold text-lg">No violations detected!</p>
              <p className="text-emerald-600 text-sm mt-1">
                Vehicle maintained safe speeds within the {speedLimit} km/h limit throughout the trip.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
