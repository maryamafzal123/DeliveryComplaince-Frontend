'use client'

import { useState, useEffect, useRef } from 'react'
import { getDevices } from '@/endpoints/fleet/dashboard'
import { Device } from '@/types/fleet'
import { apiClient } from '@/lib/http/client'
import { normalizeError } from '@/lib/http/errors'
import { FLEET_URLS } from '@/endpoints/urls/fleet'
import 'leaflet/dist/leaflet.css'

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

interface Geofence {
  name: string
  area: string
  color: string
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

// Parse Traccar area string to get center and radius
// CIRCLE (lat lng, radius) or POLYGON((lat lng, lat lng, ...))
const parseArea = (area: string) => {
  if (!area) return null
  if (area.startsWith('CIRCLE')) {
    const match = area.match(/CIRCLE\s*\(\s*([\d.-]+)\s+([\d.-]+)\s*,\s*([\d.-]+)\s*\)/)
    if (match) {
      return {
        type: 'circle',
        lat: parseFloat(match[1]),
        lng: parseFloat(match[2]),
        radius: parseFloat(match[3]),
      }
    }
  }
  if (area.startsWith('POLYGON')) {
    const coords = area.match(/[\d.-]+\s+[\d.-]+/g)
    if (coords && coords.length > 0) {
      const points = coords.map(c => {
        const [lat, lng] = c.split(/\s+/)
        return [parseFloat(lat), parseFloat(lng)]
      })
      const centerLat = points.reduce((s, p) => s + p[0], 0) / points.length
      const centerLng = points.reduce((s, p) => s + p[1], 0) / points.length
      return { type: 'polygon', lat: centerLat, lng: centerLng, points }
    }
  }
  return null
}

export default function PoiMapPage() {
  const [devices, setDevices] = useState<Device[]>([])
  const [deviceIds, setDeviceIds] = useState<string[]>([])
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [events, setEvents] = useState<PoiEvent[]>([])
  const [geofences, setGeofences] = useState<Record<string, Geofence>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<PoiEvent | null>(null)
  const mapRef = useRef<any>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const leafletRef = useRef<any>(null)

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
      setGeofences(data.geofences || {})
      setSearched(true)
      // Draw map after data loads
      setTimeout(() => drawMap(data.events || [], data.geofences || {}), 300)
    } catch (err) {
      setError(normalizeError(err))
    } finally {
      setLoading(false)
    }
  }

  const drawMap = async (eventsData: PoiEvent[], geofencesData: Record<string, Geofence>) => {
    if (!mapContainerRef.current) return

    // Dynamically import Leaflet (avoid SSR issues)
    const L = (await import('leaflet')).default
    await import('leaflet/dist/leaflet.css')
    leafletRef.current = L

    // Remove existing map
    if (mapRef.current) {
      mapRef.current.remove()
      mapRef.current = null
    }

    // Find center from first event
    let centerLat = 31.5204
    let centerLng = 74.3587
    for (const event of eventsData) {
      if (event.enterLat && event.enterLat !== 'N/A') {
        centerLat = Number(event.enterLat)
        centerLng = Number(event.enterLng)
        break
      }
      if (event.exitLat && event.exitLat !== 'N/A') {
        centerLat = Number(event.exitLat)
        centerLng = Number(event.exitLng)
        break
      }
    }

    // Init map
    const map = L.map(mapContainerRef.current).setView([centerLat, centerLng], 13)
    mapRef.current = map

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map)

    // Draw geofences that were visited
    const visitedGeofenceIds = new Set<string>()
    eventsData.forEach(e => {
      if (e.enterGeofenceId && e.enterGeofenceId !== 'N/A') visitedGeofenceIds.add(String(e.enterGeofenceId))
      if (e.exitGeofenceId && e.exitGeofenceId !== 'N/A') visitedGeofenceIds.add(String(e.exitGeofenceId))
    })

    visitedGeofenceIds.forEach(geoId => {
      const geo = geofencesData[geoId]
      if (!geo) return
      const parsed = parseArea(geo.area)
      if (!parsed) return

      const color = geo.color || '#FF0000'

      if (parsed.type === 'circle') {
        L.circle([parsed.lat, parsed.lng], {
          radius: parsed.radius,
          color: color,
          fillColor: color,
          fillOpacity: 0.1,
          weight: 2,
        }).addTo(map).bindPopup(`<b>${geo.name}</b>`)
      } else if (parsed.type === 'polygon' && parsed.points) {
        L.polygon(parsed.points as [number, number][], {
          color: color,
          fillColor: color,
          fillOpacity: 0.1,
          weight: 2,
        }).addTo(map).bindPopup(`<b>${geo.name}</b>`)
      }
    })

    // Draw enter/exit markers
    const enterIcon = L.divIcon({
      html: `<div style="background:#10b981;color:white;border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:14px;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3)">▶</div>`,
      className: '',
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    })

    const exitIcon = L.divIcon({
      html: `<div style="background:#ef4444;color:white;border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:14px;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3)">■</div>`,
      className: '',
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    })

    eventsData.forEach((event, idx) => {
      // Enter marker
      if (event.enterLat && event.enterLat !== 'N/A') {
        L.marker([Number(event.enterLat), Number(event.enterLng)], { icon: enterIcon })
          .addTo(map)
          .bindPopup(`
            <div style="min-width:180px">
              <b style="color:#10b981">▶ Entered</b><br>
              <b>${event.geofenceName}</b><br>
              <small>${event.deviceName}</small><br>
              <small>${event.enterTime !== 'N/A' ? new Date(event.enterTime).toLocaleString() : 'N/A'}</small>
            </div>
          `)
      }

      // Exit marker
      if (event.exitLat && event.exitLat !== 'N/A') {
        L.marker([Number(event.exitLat), Number(event.exitLng)], { icon: exitIcon })
          .addTo(map)
          .bindPopup(`
            <div style="min-width:180px">
              <b style="color:#ef4444">■ Exited</b><br>
              <b>${event.geofenceName}</b><br>
              <small>${event.deviceName}</small><br>
              <small>${event.exitTime !== 'N/A' ? new Date(event.exitTime).toLocaleString() : 'N/A'}</small><br>
              <small>Duration: ${formatDuration(event.enterTime, event.exitTime)}</small>
            </div>
          `)
      }
    })

    // Fit map to markers
    const bounds: [number, number][] = []
    eventsData.forEach(e => {
      if (e.enterLat !== 'N/A') bounds.push([Number(e.enterLat), Number(e.enterLng)])
      if (e.exitLat !== 'N/A') bounds.push([Number(e.exitLat), Number(e.exitLng)])
    })
    if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [40, 40] })
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-2 h-8 bg-purple-600 rounded-full" />
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">POI Map</h1>
        </div>
        <p className="text-gray-400 text-sm ml-5">
          Visualize geofence visits on a map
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
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                  Show on Map
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Map + Event List side by side */}
      {searched && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Map */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-bold text-gray-900">Visit Map</h2>
              <div className="flex items-center gap-4 text-xs text-gray-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center text-white text-xs">▶</span>
                  Enter
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-red-500 flex items-center justify-center text-white text-xs">■</span>
                  Exit
                </span>
              </div>
            </div>
            {events.length === 0 ? (
              <div className="h-96 flex items-center justify-center text-gray-400">
                <div className="text-center">
                  <div className="text-4xl mb-2">🗺️</div>
                  <p>No geofence events found</p>
                </div>
              </div>
            ) : (
              <div ref={mapContainerRef} style={{ height: '480px', width: '100%' }} />
            )}
          </div>

          {/* Event List */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h2 className="font-bold text-gray-900">Visit List</h2>
              <p className="text-xs text-gray-400 mt-0.5">{events.length} events</p>
            </div>
            <div className="overflow-y-auto" style={{ maxHeight: '480px' }}>
              {events.length === 0 ? (
                <div className="p-8 text-center text-gray-400 text-sm">No events</div>
              ) : (
                events.map((event, index) => (
                  <div
                    key={index}
                    className={`px-5 py-4 border-b border-gray-50 cursor-pointer transition-colors hover:bg-purple-50/50 ${
                      selectedEvent === event ? 'bg-purple-50' : ''
                    }`}
                    onClick={() => setSelectedEvent(event)}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="text-xs font-bold text-purple-700 truncate">
                        📍 {event.geofenceName}
                      </p>
                      <span className="text-xs font-bold text-purple-600 bg-purple-100 px-2 py-0.5 rounded-full shrink-0">
                        {formatDuration(event.enterTime, event.exitTime)}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mb-1">{event.deviceName}</p>
                    <div className="space-y-0.5">
                      <p className="text-xs text-gray-400 flex items-center gap-1">
                        <span className="text-emerald-500">▶</span>
                        {event.enterTime !== 'N/A'
                          ? new Date(event.enterTime).toLocaleTimeString()
                          : 'N/A'}
                      </p>
                      <p className="text-xs text-gray-400 flex items-center gap-1">
                        <span className="text-red-400">■</span>
                        {event.exitTime !== 'N/A'
                          ? new Date(event.exitTime).toLocaleTimeString()
                          : 'N/A'}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
