'use client'
import { fleetAPI } from '@/endpoints/fleet'
import { Device, Group } from '@/types/fleet'
import { useEffect, useState, useRef } from 'react'

export default function FleetDashboardPage() {
  const [devices, setDevices] = useState<Device[]>([])
  const [groups, setGroups] = useState<Group[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedGroup, setSelectedGroup] = useState<string>('All')
  const [search, setSearch] = useState('')
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null)
  const [view, setView] = useState<'map' | 'table'>('map')

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)

  // Leaflet refs
  const mapRef = useRef<any>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const markersRef = useRef<any[]>([])
  const leafletRef = useRef<any>(null)

  useEffect(() => {
    fleetAPI.getDashboard()
      .then((data) => {
        setDevices(data.devices || [])
        setGroups(data.groups || [])
      })
      .catch(() => setError('Failed to load fleet data'))
      .finally(() => setLoading(false))
  }, [])

  // Initialize Leaflet map
  useEffect(() => {
    if (view !== 'map') return
    if (mapRef.current) return // already initialized

    // Dynamically import leaflet (avoid SSR issues)
    import('leaflet').then((L) => {
      leafletRef.current = L.default

      // Add leaflet CSS
      if (!document.getElementById('leaflet-css')) {
        const link = document.createElement('link')
        link.id = 'leaflet-css'
        link.rel = 'stylesheet'
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
        document.head.appendChild(link)
      }

      if (!mapContainerRef.current) return

      // Init map centered on Lahore (Pepsi Pakistan default)
      const map = L.default.map(mapContainerRef.current, {
        center: [31.5204, 74.3587],
        zoom: 11,
        zoomControl: true,
      })

      L.default.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map)

      mapRef.current = map
    })

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [view])

  // Add/update markers when devices load
  useEffect(() => {
    if (!mapRef.current || !leafletRef.current) return
    if (!devices.length) return

    const L = leafletRef.current

    // Clear old markers
    markersRef.current.forEach((m) => m.remove())
    markersRef.current = []

    const bounds: [number, number][] = []

    devices.forEach((device) => {
      const pos = device.position
      if (!pos?.latitude || !pos?.longitude) return

      const lat = pos.latitude
      const lng = pos.longitude
      const isOnline = device.status === 'online' || device.status === 'moving'
      const color = isOnline ? '#16a34a' : '#ef4444'

      // Custom SVG marker
      const svgIcon = L.divIcon({
        className: '',
        html: `
          <div style="position:relative;">
            <svg width="32" height="40" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 0C7.163 0 0 7.163 0 16c0 10 16 24 16 24s16-14 16-24C32 7.163 24.837 0 16 0z" fill="${color}" stroke="white" stroke-width="2"/>
              <circle cx="16" cy="16" r="6" fill="white"/>
            </svg>
            <div style="
              position:absolute;
              top:-22px;
              left:50%;
              transform:translateX(-50%);
              background:rgba(0,0,0,0.75);
              color:white;
              font-size:10px;
              padding:2px 5px;
              border-radius:4px;
              white-space:nowrap;
              font-family:sans-serif;
              pointer-events:none;
            ">${device.name}</div>
          </div>
        `,
        iconSize: [32, 40],
        iconAnchor: [16, 40],
        popupAnchor: [0, -42],
      })

      const speed = pos.speed ? Math.round(pos.speed * 1.852) : 0
      const lastUpdate = device.lastUpdate
        ? new Date(device.lastUpdate).toLocaleString()
        : '—'

      const marker = L.marker([lat, lng], { icon: svgIcon })
        .addTo(mapRef.current)
        .bindPopup(`
          <div style="font-family:sans-serif;min-width:160px;">
            <div style="font-weight:700;font-size:13px;margin-bottom:6px;color:#1e293b;">${device.name}</div>
            <div style="font-size:12px;color:#64748b;margin-bottom:3px;">
              Status: <span style="color:${color};font-weight:600;">${device.status}</span>
            </div>
            <div style="font-size:12px;color:#64748b;margin-bottom:3px;">Speed: <b>${speed} km/h</b></div>
            <div style="font-size:12px;color:#64748b;margin-bottom:3px;">Last Update: ${lastUpdate}</div>
            ${device.contact ? `<div style="font-size:12px;color:#64748b;">Contact: ${device.contact}</div>` : ''}
          </div>
        `)

      marker.on('click', () => setSelectedDevice(device))
      markersRef.current.push(marker)
      bounds.push([lat, lng])
    })

    // Fit map to all markers
    if (bounds.length > 0) {
      mapRef.current.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 })
    }
  }, [devices, view])

  // Filter devices
  const filteredDevices = devices.filter((device) => {
    const matchesGroup = selectedGroup === 'All' || device.groupId === Number(selectedGroup)
    const matchesSearch = device.name.toLowerCase().includes(search.toLowerCase())
    return matchesGroup && matchesSearch
  })

  const totalPages = Math.ceil(filteredDevices.length / pageSize)
  const paginatedDevices = filteredDevices.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  useEffect(() => { setCurrentPage(1) }, [search, selectedGroup])

  const onlineCount = devices.filter(d => d.status === 'online' || d.status === 'moving').length
  const offlineCount = devices.filter(d => d.status !== 'online' && d.status !== 'moving').length

  return (
    <div>
      {/* Header */}
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fleet Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Live vehicle tracking</p>
        </div>
        {/* Map / Table toggle */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setView('map')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              view === 'map' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            🗺 Map
          </button>
          <button
            onClick={() => setView('table')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              view === 'table' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            ☰ Table
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-5">
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Vehicles</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{devices.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <p className="text-sm text-gray-500">Online / Moving</p>
          <p className="text-3xl font-bold text-green-600 mt-1">{onlineCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <p className="text-sm text-gray-500">Offline</p>
          <p className="text-3xl font-bold text-red-500 mt-1">{offlineCount}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-4">
        <input
          type="text"
          placeholder="Search vehicle..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
        />
        <select
          value={selectedGroup}
          onChange={(e) => setSelectedGroup(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="All">All Groups</option>
          {groups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.name}
            </option>
          ))}
        </select>
      </div>

      {/* MAP VIEW */}
      {view === 'map' && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="h-[520px] flex items-center justify-center text-gray-400">
              Loading map...
            </div>
          ) : (
            <div className="relative">
              {/* Leaflet map container */}
              <div ref={mapContainerRef} style={{ height: '520px', width: '100%' }} />

              {/* Selected device side panel */}
              {selectedDevice && (
                <div className="absolute top-3 right-3 z-[1000] bg-white rounded-xl shadow-lg border border-gray-200 p-4 w-64">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-gray-900 text-sm">{selectedDevice.name}</span>
                    <button
                      onClick={() => setSelectedDevice(null)}
                      className="text-gray-400 hover:text-gray-600 text-lg leading-none"
                    >
                      ×
                    </button>
                  </div>
                  <div className="space-y-1.5 text-xs text-gray-600">
                    <div className="flex justify-between">
                      <span>Status</span>
                      <span className={`font-semibold ${
                        selectedDevice.status === 'online' || selectedDevice.status === 'moving'
                          ? 'text-green-600' : 'text-red-500'
                      }`}>{selectedDevice.status}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Speed</span>
                      <span className="font-medium text-gray-900">
                        {selectedDevice.position
                          ? `${Math.round(selectedDevice.position.speed * 1.852)} km/h`
                          : '—'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Last Update</span>
                      <span className="font-medium text-gray-900">
                        {selectedDevice.lastUpdate
                          ? new Date(selectedDevice.lastUpdate).toLocaleTimeString()
                          : '—'}
                      </span>
                    </div>
                    {selectedDevice.model && (
                      <div className="flex justify-between">
                        <span>Model</span>
                        <span className="font-medium text-gray-900">{selectedDevice.model}</span>
                      </div>
                    )}
                    {selectedDevice.contact && (
                      <div className="flex justify-between">
                        <span>Contact</span>
                        <span className="font-medium text-gray-900">{selectedDevice.contact}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Legend */}
              <div className="absolute bottom-3 left-3 z-[1000] bg-white rounded-lg shadow border border-gray-200 px-3 py-2 flex gap-4 text-xs text-gray-600">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-green-600 inline-block" /> Online / Moving
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-red-500 inline-block" /> Offline
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TABLE VIEW */}
      {view === 'table' && (
        <>
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            {loading ? (
              <div className="p-12 text-center text-gray-400">Loading vehicles...</div>
            ) : filteredDevices.length === 0 ? (
              <div className="p-12 text-center text-gray-400">No vehicles found.</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-6 py-3 font-semibold text-gray-600">Vehicle</th>
                    <th className="text-left px-6 py-3 font-semibold text-gray-600">Status</th>
                    <th className="text-left px-6 py-3 font-semibold text-gray-600">Speed</th>
                    <th className="text-left px-6 py-3 font-semibold text-gray-600">Last Update</th>
                    <th className="text-left px-6 py-3 font-semibold text-gray-600">Model</th>
                    <th className="text-left px-6 py-3 font-semibold text-gray-600">Contact</th>
                    <th className="text-left px-6 py-3 font-semibold text-gray-600">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedDevices.map((device) => (
                    <tr
                      key={device.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4 font-medium text-gray-900">{device.name}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          device.status === 'online'
                            ? 'bg-green-100 text-green-700'
                            : device.status === 'moving'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-gray-100 text-gray-500'
                        }`}>
                          {device.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {device.position
                          ? `${Math.round(device.position.speed * 1.852)} km/h`
                          : '—'}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {device.lastUpdate
                          ? new Date(device.lastUpdate).toLocaleString()
                          : '—'}
                      </td>
                      <td className="px-6 py-4 text-gray-600">{device.model || '—'}</td>
                      <td className="px-6 py-4 text-gray-600">{device.contact || '—'}</td>
                      <td className="px-6 py-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedDevice(device)
                            setView('map')
                          }}
                          disabled={!device.position?.latitude || !device.position?.longitude}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          title={device.position ? "View on map" : "No location available"}
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          Show on Map
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination */}
          {!loading && filteredDevices.length > 0 && (
            <div className="flex items-center justify-between mt-4">
              <select
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1) }}
                className="border px-3 py-1 rounded"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
              <div className="flex gap-2 items-center">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => prev - 1)}
                  className="px-3 py-1 border rounded disabled:opacity-50"
                >
                  Prev
                </button>
                <span className="text-sm">Page {currentPage} of {totalPages}</span>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => prev + 1)}
                  className="px-3 py-1 border rounded disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
