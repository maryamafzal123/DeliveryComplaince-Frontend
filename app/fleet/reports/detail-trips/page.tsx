'use client'

import { useState, useEffect, useRef } from 'react'
import { getDevices } from '@/endpoints/fleet/dashboard'
import { Device } from '@/types/fleet'
import { apiClient } from '@/lib/http/client'
import { normalizeError } from '@/lib/http/errors'
import { FLEET_URLS } from '@/endpoints/urls/fleet'
import 'leaflet/dist/leaflet.css'

interface IdleStop {
  startTime: string
  endTime: string
  duration: number
  latitude: number
  longitude: number
}

interface TripEvent {
  type: string
  serverTime: string
  lat: number
  lng: number
}

interface DetailTrip {
  deviceId: number
  deviceName: string
  startTime: string
  endTime: string
  distance: number
  averageSpeed: number
  maxSpeed: number
  startAddress: string
  endAddress: string
  idleCounts: number
  idleTime: string
  idleStops: IdleStop[]
  route: { latitude: number; longitude: number }[]
  events: TripEvent[]
}

const formatDuration = (ms: number) => {
  const s = Math.floor(ms / 1000)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  if (h > 0) return `${h}h ${m}m`
  return `${m}m`
}

const formatSpeed = (kmh: number) => `${kmh.toFixed(1)} km/h`
const formatDistance = (m: number) => `${(m / 1000).toFixed(1)} km`

const EVENT_COLORS: Record<string, string> = {
  ignitionOn: '#10b981',
  ignitionOff: '#ef4444',
  idleOn: '#f59e0b',
  idleOff: '#f59e0b',
  hardBraking: '#dc2626',
  hardAcceleration: '#7c3aed',
  geofenceEnter: '#3b82f6',
  geofenceExit: '#6366f1',
}

const EVENT_LABELS: Record<string, string> = {
  ignitionOn: '🟢 Ignition On',
  ignitionOff: '🔴 Ignition Off',
  idleOn: '🟡 Idle Start',
  idleOff: '🟡 Idle End',
  hardBraking: '🛑 Hard Braking',
  hardAcceleration: '⚡ Hard Acceleration',
  geofenceEnter: '📍 Geofence Enter',
  geofenceExit: '📍 Geofence Exit',
}

export default function DetailTripPage() {
  const [devices, setDevices] = useState<Device[]>([])
  const [deviceIds, setDeviceIds] = useState<string[]>([])
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [trips, setTrips] = useState<DetailTrip[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)
  const [expandedTrip, setExpandedTrip] = useState<number | null>(null)
  const [activeTab, setActiveTab] = useState<Record<number, 'map' | 'events' | 'idle'>>({})
  const mapRefs = useRef<Record<number, any>>({})
  const mapContainerRefs = useRef<Record<number, HTMLDivElement | null>>({})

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
      const { data } = await apiClient.get(`${FLEET_URLS.detailTrips}?${params.toString()}`)
      setTrips(data.trips || [])
      setSearched(true)
      setExpandedTrip(null)
    } catch (err) {
      setError(normalizeError(err))
    } finally {
      setLoading(false)
    }
  }

  const handleExpandTrip = async (index: number) => {
    if (expandedTrip === index) {
      setExpandedTrip(null)
      return
    }
    setExpandedTrip(index)
    setActiveTab(prev => ({ ...prev, [index]: prev[index] || 'map' }))
    // Draw map after expansion
    setTimeout(() => drawTripMap(index), 400)
  }

  const drawTripMap = async (index: number) => {
    const trip = trips[index]
    if (!trip || !mapContainerRefs.current[index]) return

    const L = (await import('leaflet')).default

    // Remove existing map
    if (mapRefs.current[index]) {
      mapRefs.current[index].remove()
      mapRefs.current[index] = null
    }

    const container = mapContainerRefs.current[index]
    if (!container) return

    const center = trip.route.length > 0
      ? [trip.route[0].latitude, trip.route[0].longitude]
      : [31.5204, 74.3587]

    const map = L.map(container).setView(center as [number, number], 12)
    mapRefs.current[index] = map

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map)

    // Draw route polyline
    if (trip.route.length > 1) {
      const routePoints = trip.route.map(p => [p.latitude, p.longitude] as [number, number])
      L.polyline(routePoints, { color: '#3b82f6', weight: 3, opacity: 0.8 }).addTo(map)
      map.fitBounds(routePoints, { padding: [30, 30] })
    }

    // Start marker
    if (trip.route.length > 0) {
      const startIcon = L.divIcon({
        html: `<div style="background:#10b981;color:white;border-radius:50%;width:24px;height:24px;display:flex;align-items:center;justify-content:center;font-size:12px;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3);font-weight:bold">S</div>`,
        className: '', iconSize: [24, 24], iconAnchor: [12, 12],
      })
      L.marker([trip.route[0].latitude, trip.route[0].longitude], { icon: startIcon })
        .addTo(map)
        .bindPopup(`<b>Start</b><br>${trip.startAddress}`)
    }

    // End marker
    if (trip.route.length > 1) {
      const last = trip.route[trip.route.length - 1]
      const endIcon = L.divIcon({
        html: `<div style="background:#ef4444;color:white;border-radius:50%;width:24px;height:24px;display:flex;align-items:center;justify-content:center;font-size:12px;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3);font-weight:bold">E</div>`,
        className: '', iconSize: [24, 24], iconAnchor: [12, 12],
      })
      L.marker([last.latitude, last.longitude], { icon: endIcon })
        .addTo(map)
        .bindPopup(`<b>End</b><br>${trip.endAddress}`)
    }

    // Idle stop markers
    trip.idleStops.forEach((stop, i) => {
      if (!stop.latitude || !stop.longitude) return
      const idleIcon = L.divIcon({
        html: `<div style="background:#f59e0b;color:white;border-radius:50%;width:20px;height:20px;display:flex;align-items:center;justify-content:center;font-size:10px;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3)">P</div>`,
        className: '', iconSize: [20, 20], iconAnchor: [10, 10],
      })
      L.marker([stop.latitude, stop.longitude], { icon: idleIcon })
        .addTo(map)
        .bindPopup(`<b>Idle Stop ${i + 1}</b><br>Duration: ${Math.round(stop.duration / 60)}m`)
    })
  }

  const totalDistance = trips.reduce((s, t) => s + t.distance, 0)
  const totalIdleCount = trips.reduce((s, t) => s + t.idleCounts, 0)

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-2 h-8 bg-blue-600 rounded-full" />
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Detail Trip Report</h1>
        </div>
        <p className="text-gray-400 text-sm ml-5">
          Full trip breakdown — route, events, idle stops and addresses per trip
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
              className="px-7 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-all shadow-sm flex items-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Analyzing... (may take 30s)
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                  Get Detail Trips
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      {searched && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-blue-50 rounded-full -translate-y-6 translate-x-6" />
              <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-2">Total Trips</p>
              <p className="font-black text-3xl text-blue-600">{trips.length}</p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-50 rounded-full -translate-y-6 translate-x-6" />
              <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-2">Total Distance</p>
              <p className="font-black text-2xl text-emerald-600">{formatDistance(totalDistance)}</p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-amber-50 rounded-full -translate-y-6 translate-x-6" />
              <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-2">Total Idle Stops</p>
              <p className="font-black text-3xl text-amber-500">{totalIdleCount}</p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-purple-50 rounded-full -translate-y-6 translate-x-6" />
              <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-2">Vehicles</p>
              <p className="font-black text-3xl text-purple-600">{deviceIds.length}</p>
            </div>
          </div>

          {/* Trip Cards */}
          {trips.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-16 text-center">
              <div className="text-5xl mb-4">🚛</div>
              <p className="font-semibold text-gray-700">No trips found</p>
              <p className="text-gray-400 text-sm mt-1">No trips for selected vehicles in this date range.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {trips.map((trip, index) => (
                <div key={index} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

                  {/* Trip Header — always visible */}
                  <div
                    className="px-6 py-5 cursor-pointer hover:bg-gray-50/80 transition-colors"
                    onClick={() => handleExpandTrip(index)}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        {/* Vehicle + Trip number */}
                        <div className="flex items-center gap-3 mb-3">
                          <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
                            Trip {index + 1}
                          </span>
                          <span className="text-sm font-bold text-gray-800">{trip.deviceName}</span>
                          {trip.idleCounts > 0 && (
                            <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full font-medium">
                              {trip.idleCounts} idle stops
                            </span>
                          )}
                        </div>

                        {/* Route summary */}
                        <div className="flex items-start gap-3 mb-3">
                          <div className="flex flex-col items-center shrink-0 mt-1">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                            <span className="w-0.5 h-8 bg-gray-200 my-1" />
                            <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                          </div>
                          <div className="space-y-2 flex-1 min-w-0">
                            <p className="text-xs text-gray-600 leading-relaxed truncate">
                              <span className="text-gray-400 mr-1">{new Date(trip.startTime).toLocaleTimeString()}</span>
                              {trip.startAddress}
                            </p>
                            <p className="text-xs text-gray-600 leading-relaxed truncate">
                              <span className="text-gray-400 mr-1">{new Date(trip.endTime).toLocaleTimeString()}</span>
                              {trip.endAddress}
                            </p>
                          </div>
                        </div>

                        {/* Stats row */}
                        <div className="flex items-center gap-4 flex-wrap">
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            📏 <span className="font-semibold text-gray-700">{formatDistance(trip.distance)}</span>
                          </span>
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            ⚡ avg <span className="font-semibold text-gray-700">{formatSpeed(trip.averageSpeed)}</span>
                          </span>
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            🏎️ max <span className="font-semibold text-gray-700">{formatSpeed(trip.maxSpeed)}</span>
                          </span>
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            ⏱️ <span className="font-semibold text-gray-700">{formatDuration(trip.duration || 0)}</span>
                          </span>
                          {trip.idleCounts > 0 && (
                            <span className="text-xs text-amber-600 flex items-center gap-1">
                              🅿️ idle <span className="font-semibold">{trip.idleTime}</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Expand arrow */}
                      <div className={`transition-transform duration-200 shrink-0 mt-1 ${expandedTrip === index ? 'rotate-180' : ''}`}>
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Expanded Content */}
                  {expandedTrip === index && (
                    <div className="border-t border-gray-100">
                      {/* Tabs */}
                      <div className="flex border-b border-gray-100 px-6">
                        {(['map', 'events', 'idle'] as const).map(tab => (
                          <button
                            key={tab}
                            onClick={() => {
                              setActiveTab(prev => ({ ...prev, [index]: tab }))
                              if (tab === 'map') setTimeout(() => drawTripMap(index), 100)
                            }}
                            className={`px-4 py-3 text-xs font-semibold transition-colors border-b-2 -mb-px ${
                              (activeTab[index] || 'map') === tab
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-400 hover:text-gray-600'
                            }`}
                          >
                            {tab === 'map' && '🗺️ Route Map'}
                            {tab === 'events' && `📋 Events (${trip.events.length})`}
                            {tab === 'idle' && `🅿️ Idle Stops (${trip.idleStops.length})`}
                          </button>
                        ))}
                      </div>

                      {/* Map Tab */}
                      {(activeTab[index] || 'map') === 'map' && (
                        <div>
                          {trip.route.length === 0 ? (
                            <div className="h-64 flex items-center justify-center text-gray-400 text-sm">
                              No route data available
                            </div>
                          ) : (
                            <div
                              ref={el => { mapContainerRefs.current[index] = el }}
                              style={{ height: '400px', width: '100%' }}
                            />
                          )}
                          {/* Map legend */}
                          <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 flex items-center gap-5 text-xs text-gray-500">
                            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-emerald-500" /> Start</span>
                            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-red-500" /> End</span>
                            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-amber-400" /> Idle</span>
                            <span className="flex items-center gap-1.5"><span className="w-6 h-0.5 bg-blue-500" /> Route</span>
                          </div>
                        </div>
                      )}

                      {/* Events Tab */}
                      {(activeTab[index] || 'map') === 'events' && (
                        <div className="max-h-80 overflow-y-auto">
                          {trip.events.length === 0 ? (
                            <div className="p-10 text-center text-gray-400 text-sm">
                              No events recorded for this trip
                            </div>
                          ) : (
                            <div className="divide-y divide-gray-50">
                              {trip.events.map((event, ei) => (
                                <div key={ei} className="flex items-center gap-4 px-6 py-3 hover:bg-gray-50 transition-colors">
                                  <span
                                    className="w-2.5 h-2.5 rounded-full shrink-0"
                                    style={{ background: EVENT_COLORS[event.type] || '#9ca3af' }}
                                  />
                                  <span className="text-xs font-medium text-gray-700 w-40 shrink-0">
                                    {EVENT_LABELS[event.type] || event.type}
                                  </span>
                                  <span className="text-xs text-gray-400">
                                    {new Date(event.serverTime).toLocaleString()}
                                  </span>
                                  {event.lat && event.lng && (
                                    <a
                                      href={`https://www.google.com/maps?q=${event.lat},${event.lng}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-xs text-blue-400 hover:text-blue-600 ml-auto"
                                    >
                                      🗺️ Map
                                    </a>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Idle Stops Tab */}
                      {(activeTab[index] || 'map') === 'idle' && (
                        <div className="max-h-80 overflow-y-auto">
                          {trip.idleStops.length === 0 ? (
                            <div className="p-10 text-center text-gray-400 text-sm">
                              No idle stops detected in this trip
                            </div>
                          ) : (
                            <div className="divide-y divide-gray-50">
                              {trip.idleStops.map((stop, si) => (
                                <div key={si} className="flex items-center gap-4 px-6 py-3.5 hover:bg-amber-50/30 transition-colors">
                                  <span className="text-xs text-gray-400 font-mono w-6 shrink-0">
                                    {String(si + 1).padStart(2, '0')}
                                  </span>
                                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0" />
                                  <div className="flex-1 min-w-0">
                                    <p className="text-xs text-gray-600">
                                      {new Date(stop.startTime).toLocaleString()} → {new Date(stop.endTime).toLocaleString()}
                                    </p>
                                  </div>
                                  <span className="text-xs font-bold text-amber-600 bg-amber-100 px-2.5 py-1 rounded-lg shrink-0">
                                    {Math.round(stop.duration / 60)}m
                                  </span>
                                  {stop.latitude && stop.longitude && (
                                    <a
                                      href={`https://www.google.com/maps?q=${stop.latitude},${stop.longitude}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-xs text-blue-400 hover:text-blue-600 shrink-0"
                                    >
                                      🗺️
                                    </a>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
