'use client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/label'
import { SpinnerButton } from '@/components/uiUtils/SpinnerButton'
import { adminAPI } from '@/endpoints/admin'
import type { Role, UserFormData } from '@/types/admin'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'

interface AddUserFormValues {
  name: string
  email: string
  password: string
  traccar_username: string
  traccar_password: string
  roles: number[]
}

export default function AddUserPage() {
  const router = useRouter()
  const [availableRoles, setAvailableRoles] = useState<Role[]>([])
  const [rolesLoading, setRolesLoading] = useState(true)

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AddUserFormValues>({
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
    adminAPI
      .getRoles()
      .then(setAvailableRoles)
      .catch(() => { })
      .finally(() => setRolesLoading(false))
  }, [])

  const onSubmit = handleSubmit(async (values) => {
    if (values.roles.length === 0) {
      setError('roles', { message: 'At least one role must be assigned' })
      return
    }
    try {
      const payload: UserFormData = {
        name: values.name,
        email: values.email,
        password: values.password,
        traccar_username: values.traccar_username,
        traccar_password: values.traccar_password,
        roles: values.roles,
      }
      await adminAPI.addUser(payload)
      router.push('/admin/users')
    } catch (err) {
      setError('root', {
        message: err instanceof Error ? err.message : 'Failed to add user',
      })
    }
  })

  return (
    <div className="max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/users" className="text-gray-400 hover:text-gray-600 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add User</h1>
          <p className="text-gray-500 text-sm mt-0.5">Create a new system user</p>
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

          <FieldWrapper label="Password *" error={errors.password?.message}>
            <Input
              type="password"
              placeholder="Min. 8 characters"
              disabled={isSubmitting}
              aria-invalid={!!errors.password}
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 8, message: 'Must be at least 8 characters' },
              })}
            />
          </FieldWrapper>

          <FieldWrapper label="Traccar Username" error={errors.traccar_username?.message}>
            <Input
              placeholder="Traccar account username (optional)"
              disabled={isSubmitting}
              {...register('traccar_username')}
            />
          </FieldWrapper>

          <FieldWrapper label="Traccar Password" error={errors.traccar_password?.message}>
            <Input
              type="password"
              placeholder="Traccar account password (optional)"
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
                {rolesLoading ? (
                  <p className="text-sm text-gray-400">Loading roles...</p>
                ) : availableRoles.length === 0 ? (
                  <p className="text-sm text-gray-400">No roles available.</p>
                ) : (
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
                )}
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
            label="Add User"
            loadingLabel="Adding..."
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
