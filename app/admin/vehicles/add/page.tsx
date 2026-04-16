'use client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/label'
import { SpinnerButton } from '@/components/uiUtils/SpinnerButton'
import { adminAPI } from '@/endpoints/admin'
import type { TraccarDevice, VehicleFormData } from '@/types/admin'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'

export default function AddVehiclePage() {
  const router = useRouter()
  const [devices, setDevices] = useState<TraccarDevice[]>([])

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<VehicleFormData>({
    defaultValues: {
      type: '',
      traccar_vehicle_id: '',
      traccar_vehicle_name: '',
      client_vehicle_no: '',
      client_vehicle_id: '',
    },
  })

  useEffect(() => {
    adminAPI
      .getTraccarDevices()
      .then(setDevices)
      .catch(() => { })
  }, [])

  const onSubmit = handleSubmit(async (values) => {
    try {
      await adminAPI.addVehicle(values)
      router.push('/admin/vehicles')
    } catch (err) {
      setError('root', {
        message: err instanceof Error ? err.message : 'Failed to add vehicle',
      })
    }
  })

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

      <form
        onSubmit={onSubmit}
        noValidate
        className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6"
      >
        {errors.root?.message && (
          <div className="mb-5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {errors.root.message}
          </div>
        )}

        <div className="flex flex-col gap-4">
          <FieldWrapper label="Type *" error={errors.type?.message}>
            <Input
              placeholder="e.g. truck, van, bike"
              disabled={isSubmitting}
              aria-invalid={!!errors.type}
              {...register('type', { required: 'Vehicle type is required' })}
            />
          </FieldWrapper>

          <Controller
            control={control}
            name="traccar_vehicle_id"
            render={({ field }) => (
              <div className="flex flex-col gap-1.5">
                <Label>Traccar Device</Label>
                <select
                  value={field.value}
                  onChange={(e) => {
                    const id = e.target.value
                    field.onChange(id)
                    const device = devices.find((d) => String(d.id) === id)
                    if (device) {
                      setValue('traccar_vehicle_name', device.name, {
                        shouldDirty: true,
                      })
                    }
                  }}
                  disabled={isSubmitting}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors"
                >
                  <option value="">No device selected</option>
                  {devices.map((device) => (
                    <option key={device.id} value={String(device.id)}>
                      {device.name} ({device.uniqueId})
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-400 mt-0.5">
                  Links this vehicle to a Traccar GPS device
                </p>
              </div>
            )}
          />

          <FieldWrapper label="Traccar Vehicle Name">
            <Input
              placeholder="Name as shown in Traccar"
              disabled={isSubmitting}
              {...register('traccar_vehicle_name')}
            />
          </FieldWrapper>

          <FieldWrapper label="Client Vehicle No.">
            <Input
              placeholder="e.g. ABC-1234 (plate number)"
              disabled={isSubmitting}
              {...register('client_vehicle_no')}
            />
          </FieldWrapper>

          <FieldWrapper label="Client Vehicle ID">
            <Input
              placeholder="Internal client ID (optional)"
              disabled={isSubmitting}
              {...register('client_vehicle_id')}
            />
          </FieldWrapper>
        </div>

        <div className="mt-6 flex gap-3">
          <SpinnerButton
            type="submit"
            isLoading={isSubmitting}
            label="Add Vehicle"
            loadingLabel="Adding..."
          />
          <Link href="/admin/vehicles">
            <Button type="button" variant="secondary" disabled={isSubmitting}>
              Cancel
            </Button>
          </Link>
        </div>
      </form>
    </div>
  )
}

function FieldWrapper({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
}