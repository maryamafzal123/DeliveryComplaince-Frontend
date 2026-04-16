'use client'
import { adminAPI } from '@/endpoints/admin'
import { Vehicle } from '@/types/admin'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function ListVehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    adminAPI.getVehicles()
      .then(setVehicles)
      .catch(() => setError('Failed to load vehicles'))
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this vehicle?')) return
    setDeletingId(id)
    try {
      await adminAPI.deleteVehicle(id)
      setVehicles((prev) => prev.filter((v) => v.id !== id))
    } catch {
      setError('Failed to delete vehicle')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Vehicles</h1>
          <p className="text-gray-500 text-sm mt-1">Manage fleet vehicles</p>
        </div>
        <Link
          href="/admin/vehicles/add"
          className="px-4 py-2 bg-green-600 text-white text-sm font-semibold rounded-lg hover:bg-green-700 transition-colors"
        >
          + Add Vehicle
        </Link>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-400">Loading...</div>
        ) : vehicles.length === 0 ? (
          <div className="p-12 text-center text-gray-400">No vehicles found.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Traccar Name</th>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Type</th>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Client Vehicle No.</th>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Client Vehicle ID</th>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Traccar Device ID</th>
                <th className="text-right px-6 py-3 font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {vehicles.map((vehicle) => (
                <tr key={vehicle.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">{vehicle.traccar_vehicle_name || '—'}</td>
                  <td className="px-6 py-4 text-gray-600">{vehicle.type}</td>
                  <td className="px-6 py-4 text-gray-600">{vehicle.client_vehicle_no || '—'}</td>
                  <td className="px-6 py-4 text-gray-600">{vehicle.client_vehicle_id || '—'}</td>
                  <td className="px-6 py-4 text-gray-600">{vehicle.traccar_vehicle_id || '—'}</td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <Link
                      href={`/admin/vehicles/${vehicle.id}/edit`}
                      className="px-3 py-1.5 text-xs font-semibold text-green-600 border border-green-300 rounded-lg hover:bg-green-50 transition-colors"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(vehicle.id)}
                      disabled={deletingId === vehicle.id}
                      className="px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                    >
                      {deletingId === vehicle.id ? 'Deleting...' : 'Delete'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}