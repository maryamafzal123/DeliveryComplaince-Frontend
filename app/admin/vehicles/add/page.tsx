'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { adminAPI } from '@/lib/api'
import { TraccarDevice } from '@/types/admin'

export default function AddVehiclePage() {
  const router = useRouter()
  const [form, setForm] = useState({
    type: '',
    traccar_vehicle_name: '',
    traccar_vehicle_id: '',
    client_vehicle_no: '',
    client_vehicle_id: '',
  })
  const [devices, setDevices] = useState<TraccarDevice[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    adminAPI.getTraccarDevices()
      .then(setDevices)
      .catch(() => {/* silently fail */})
  }, [])

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  // When a Traccar device is selected, auto-fill name and device ID
  const handleDeviceSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const deviceId = e.target.value
    const device = devices.find((d) => String(d.id) === deviceId)
    setForm((prev) => ({
      ...prev,
      traccar_vehicle_id: deviceId,
      traccar_vehicle_name: device ? device.name : prev.traccar_vehicle_name,
    }))
  }

  const handleSubmit = async () => {
    if (!form.type) {
      setError('Vehicle type is required')
      return
    }
    setLoading(true)
    setError('')
    try {
      await adminAPI.addVehicle(form)
      router.push('/admin/vehicles')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to add vehicle')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/vehicles" className="text-gray-400 hover:text-gray-600 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add Vehicle</h1>
          <p className="text-gray-500 text-sm mt-0.5">Register a new vehicle</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
        {error && (
          <div className="mb-5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-4">
          <Input label="Type *" placeholder="e.g. truck, van, bike" value={form.type} onChange={handleChange('type')} disabled={loading} />

          {/* Traccar Device dropdown — selects device and auto-fills name + ID */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Traccar Device</label>
            <select
              value={form.traccar_vehicle_id}
              onChange={handleDeviceSelect}
              disabled={loading}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors"
            >
              <option value="">No device selected</option>
              {devices.map((device) => (
                <option key={device.id} value={String(device.id)}>
                  {device.name} ({device.uniqueId})
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-400 mt-0.5">Links this vehicle to a Traccar GPS device</p>
          </div>

          <Input label="Traccar Vehicle Name" placeholder="Name as shown in Traccar" value={form.traccar_vehicle_name} onChange={handleChange('traccar_vehicle_name')} disabled={loading} />
          <Input label="Client Vehicle No." placeholder="e.g. ABC-1234 (plate number)" value={form.client_vehicle_no} onChange={handleChange('client_vehicle_no')} disabled={loading} />
          <Input label="Client Vehicle ID" placeholder="Internal client ID (optional)" value={form.client_vehicle_id} onChange={handleChange('client_vehicle_id')} disabled={loading} />
        </div>

        <div className="mt-6 flex gap-3">
          <Button onClick={handleSubmit} loading={loading}>Add Vehicle</Button>
          <Link href="/admin/vehicles">
            <Button variant="secondary" disabled={loading}>Cancel</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}

