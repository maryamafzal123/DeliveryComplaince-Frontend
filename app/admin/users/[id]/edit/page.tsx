'use client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/label'
import { SpinnerButton } from '@/components/uiUtils/SpinnerButton'
import { adminAPI } from '@/endpoints/admin'
import type { Role, UserFormData } from '@/types/admin'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { use, useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'

interface EditUserFormValues {
  name: string
  email: string
  password: string
  traccar_username: string
  traccar_password: string
  roles: number[]
}

export default function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [availableRoles, setAvailableRoles] = useState<Role[]>([])
  const [fetchLoading, setFetchLoading] = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EditUserFormValues>({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      traccar_username: '',
      traccar_password: '',
      roles: [],
    },
  })

  useEffect(() => {
    Promise.all([adminAPI.getUser(id), adminAPI.getRoles()])
      .then(([user, roles]) => {
        reset({
          name: user.name,
          email: user.email,
          password: '',
          traccar_username: user.traccar_username ?? '',
          traccar_password: '',
          roles: user.roles.map((r) => Number(r.id)),
        })
        setAvailableRoles(roles)
      })
      .catch(() => setFetchError('Failed to load user'))
      .finally(() => setFetchLoading(false))
  }, [id, reset])

  const onSubmit = handleSubmit(async (values) => {
    if (values.roles.length === 0) {
      setError('roles', { message: 'At least one role must be assigned' })
      return
    }
    try {
      const payload: Partial<UserFormData> = {
        name: values.name,
        email: values.email,
        roles: values.roles,
        traccar_username: values.traccar_username,
      }
      if (values.password) payload.password = values.password
      if (values.traccar_password) payload.traccar_password = values.traccar_password
      await adminAPI.updateUser(id, payload)
      router.push('/admin/users')
    } catch (err) {
      setError('root', {
        message: err instanceof Error ? err.message : 'Failed to update user',
      })
    }
  })

  if (fetchLoading) {
    return <div className="text-gray-400 py-12 text-center">Loading user...</div>
  }

  return (
    <div className="max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/users" className="text-gray-400 hover:text-gray-600 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Edit User</h1>
          <p className="text-gray-500 text-sm mt-0.5">Update user details</p>
        </div>
      </div>

      <form
        onSubmit={onSubmit}
        noValidate
        className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6"
      >
        {(fetchError || errors.root?.message) && (
          <div className="mb-5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {fetchError ?? errors.root?.message}
          </div>
        )}

        <div className="flex flex-col gap-4">
          <FieldWrapper label="Name *" error={errors.name?.message}>
            <Input
              placeholder="Full name"
              disabled={isSubmitting}
              aria-invalid={!!errors.name}
              {...register('name', { required: 'Name is required' })}
            />
          </FieldWrapper>

          <FieldWrapper label="Email *" error={errors.email?.message}>
            <Input
              type="email"
              placeholder="Email address"
              disabled={isSubmitting}
              aria-invalid={!!errors.email}
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Enter a valid email',
                },
              })}
            />
          </FieldWrapper>

          <FieldWrapper label="New Password" error={errors.password?.message}>
            <Input
              type="password"
              placeholder="Leave blank to keep current password"
              disabled={isSubmitting}
              {...register('password', {
                minLength: {
                  value: 8,
                  message: 'Must be at least 8 characters',
                },
                validate: (v) => v === '' || v.length >= 8 || 'Must be at least 8 characters',
              })}
            />
          </FieldWrapper>

          <FieldWrapper label="Traccar Username" error={errors.traccar_username?.message}>
            <Input
              placeholder="Traccar account username"
              disabled={isSubmitting}
              {...register('traccar_username')}
            />
          </FieldWrapper>

          <FieldWrapper label="New Traccar Password" error={errors.traccar_password?.message}>
            <Input
              type="password"
              placeholder="Leave blank to keep current"
              disabled={isSubmitting}
              {...register('traccar_password')}
            />
          </FieldWrapper>

          <Controller
            name="roles"
            control={control}
            rules={{
              validate: (value) => value.length > 0 || 'At least one role must be assigned',
            }}
            render={({ field, fieldState }) => (
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">
                  Roles * <span className="text-gray-400 font-normal">(select at least one)</span>
                </label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {availableRoles.map((role) => {
                    const roleId = Number(role.id)
                    const checked = field.value.includes(roleId)
                    return (
                      <label
                        key={role.id}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer transition-colors text-sm ${checked
                            ? 'bg-blue-50 border-blue-400 text-blue-700 font-medium'
                            : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                          }`}
                      >
                        <input
                          type="checkbox"
                          className="accent-blue-600"
                          checked={checked}
                          disabled={isSubmitting}
                          onChange={() => {
                            if (checked) {
                              field.onChange(field.value.filter((id) => id !== roleId))
                            } else {
                              field.onChange([...field.value, roleId])
                            }
                          }}
                        />
                        {role.name}
                      </label>
                    )
                  })}
                </div>
                {fieldState.error && (
                  <p className="text-xs text-red-600 mt-1">{fieldState.error.message}</p>
                )}
              </div>
            )}
          />
        </div>

        <div className="mt-6 flex gap-3">
          <SpinnerButton
            type="submit"
            isLoading={isSubmitting}
            label="Save Changes"
            loadingLabel="Saving..."
          />
          <Link href="/admin/users">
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