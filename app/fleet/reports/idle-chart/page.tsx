'use client'

import { useState, useEffect } from 'react'
import { getDevices } from '@/endpoints/fleet/dashboard'
import { Device } from '@/types/fleet'
import { apiClient } from '@/lib/http/client'
import { normalizeError } from '@/lib/http/errors'
import { FLEET_URLS } from '@/endpoints/urls/fleet'
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'

interface IdleChartData {
  deviceName: string
  movingMinutes: number
  idlingMinutes: number
  distanceKm: number
  totalMinutes: number
  movingPercent: number
  idlingPercent: number
}

const COLORS = {
  moving: '#3b82f6',  // blue
  idling: '#f97316',  // orange
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const item = payload[0]
    return (
      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl px-4 py-3 text-xs">
        <p className="text-gray-400 mb-1 font-medium">{item.name}</p>
        <p className="font-bold text-lg" style={{ color: item.payload.fill }}>
          {item.value.toFixed(1)} <span className="text-xs font-normal text-gray-400">min</span>
        </p>
        <p className="text-gray-400 text-xs">
          {item.payload.percent.toFixed(1)}% of total
        </p>
      </div>
    )
  }
  return null
}

const CustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
  const RADIAN = Math.PI / 180
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)
  if (percent < 0.05) return null  // ← this hides the orange 0% slice label
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={13} fontWeight="bold">
      {`${(percent * 100).toFixed(1)}%`}
    </text>
  )
}

const formatMinutes = (minutes: number) => {
  const hrs = Math.floor(minutes / 60)
  const mins = Math.round(minutes % 60)
  if (hrs > 0) return `${hrs}h ${mins}m`
  return `${mins}m`
}

export default function IdleChartPage() {
  const [devices, setDevices] = useState<Device[]>([])
  const [deviceId, setDeviceId] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [chartData, setChartData] = useState<IdleChartData | null>(null)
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
      const { data } = await apiClient.get(FLEET_URLS.idleChart, {
        params: { deviceId, from, to }
      })
      setChartData(data)
      setSearched(true)
    } catch (err) {
      setError(normalizeError(err))
    } finally {
      setLoading(false)
    }
  }

  const pieData = chartData ? [
    {
      name: 'Moving',
      value: chartData.movingMinutes,
      percent: chartData.movingPercent,
      fill: COLORS.moving,
    },
    {
      name: 'Idling',
      value: chartData.idlingMinutes,
      percent: chartData.idlingPercent,
      fill: COLORS.idling,
    },
  ] : []

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-2 h-8 bg-orange-500 rounded-full" />
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Idle Chart</h1>
        </div>
        <p className="text-gray-400 text-sm ml-5">
          Visual breakdown of moving vs idling time for a vehicle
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
              className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-400 bg-gray-50 w-60"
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
              className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-400 bg-gray-50"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">To</label>
            <input
              type="datetime-local"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-400 bg-gray-50"
            />
          </div>

          <button
            onClick={handleFetch}
            disabled={loading}
            className="px-7 py-2.5 bg-orange-500 text-white rounded-xl text-sm font-semibold hover:bg-orange-600 disabled:opacity-50 transition-all shadow-sm flex items-center gap-2"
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
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
                </svg>
                Generate Chart
              </>
            )}
          </button>
        </div>
      </div>

      {/* Results */}
      {searched && chartData && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-2">Vehicle</p>
              <p className="font-bold text-gray-900 text-sm truncate">{chartData.deviceName}</p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-blue-50 rounded-full -translate-y-6 translate-x-6" />
              <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-2">Moving Time</p>
              <p className="font-black text-2xl text-blue-600">{formatMinutes(chartData.movingMinutes)}</p>
              <p className="text-xs text-blue-400 mt-1">{chartData.movingPercent}% of total</p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-orange-50 rounded-full -translate-y-6 translate-x-6" />
              <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-2">Idle Time</p>
              <p className="font-black text-2xl text-orange-500">{formatMinutes(chartData.idlingMinutes)}</p>
              <p className="text-xs text-orange-400 mt-1">{chartData.idlingPercent}% of total</p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-50 rounded-full -translate-y-6 translate-x-6" />
              <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-2">Distance</p>
              <p className="font-black text-2xl text-emerald-600">{chartData.distanceKm}</p>
              <p className="text-xs text-emerald-400 mt-1">km driven</p>
            </div>
          </div>

          {/* Chart + breakdown side by side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Pie Chart */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="font-bold text-gray-900 mb-1">Time Distribution</h2>
              <p className="text-xs text-gray-400 mb-6">Moving vs Idling breakdown</p>

              {chartData.totalMinutes === 0 ? (
                <div className="h-64 flex items-center justify-center text-gray-400 text-sm">
                  No data available for this period
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={70}
                      outerRadius={110}
                      paddingAngle={3}
                      dataKey="value"
                      labelLine={false}
                      label={CustomLabel}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              )}

              {/* Legend */}
              <div className="flex items-center justify-center gap-6 mt-2">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-blue-500 inline-block" />
                  <span className="text-xs text-gray-600">Moving</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-orange-500 inline-block" />
                  <span className="text-xs text-gray-600">Idling</span>
                </div>
              </div>
            </div>

            {/* Detailed Breakdown */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="font-bold text-gray-900 mb-1">Detailed Breakdown</h2>
              <p className="text-xs text-gray-400 mb-6">Time and efficiency metrics</p>

              <div className="space-y-5">
                {/* Moving bar */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-blue-500" />
                      <span className="text-sm font-semibold text-gray-700">Moving</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold text-blue-600">{formatMinutes(chartData.movingMinutes)}</span>
                      <span className="text-xs text-gray-400 ml-2">({chartData.movingPercent}%)</span>
                    </div>
                  </div>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full transition-all duration-700"
                      style={{ width: `${chartData.movingPercent}%` }}
                    />
                  </div>
                </div>

                {/* Idling bar */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-orange-500" />
                      <span className="text-sm font-semibold text-gray-700">Idling</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold text-orange-500">{formatMinutes(chartData.idlingMinutes)}</span>
                      <span className="text-xs text-gray-400 ml-2">({chartData.idlingPercent}%)</span>
                    </div>
                  </div>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-orange-500 rounded-full transition-all duration-700"
                      style={{ width: `${chartData.idlingPercent}%` }}
                    />
                  </div>
                </div>

                {/* Divider */}
                <div className="border-t border-gray-100 pt-4 mt-4 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Total Time</span>
                    <span className="font-semibold text-gray-900">{formatMinutes(chartData.totalMinutes)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Distance Driven</span>
                    <span className="font-semibold text-emerald-600">{chartData.distanceKm} km</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Efficiency</span>
                    <span className={`font-semibold ${
                      chartData.movingPercent >= 70
                        ? 'text-emerald-600'
                        : chartData.movingPercent >= 50
                        ? 'text-yellow-600'
                        : 'text-red-600'
                    }`}>
                      {chartData.movingPercent >= 70 ? '✅ Good' :
                       chartData.movingPercent >= 50 ? '⚠️ Average' : '🔴 Poor'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
