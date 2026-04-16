'use client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/label'
import { SpinnerButton } from '@/components/uiUtils/SpinnerButton'
import { adminAPI } from '@/endpoints/admin'
import type { RoleFormData } from '@/types/admin'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'

export default function AddRolePage() {
  const router = useRouter()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RoleFormData>({ defaultValues: { name: '' } })

  const onSubmit = handleSubmit(async (values) => {
    try {
      await adminAPI.addRole(values)
      router.push('/admin/roles')
    } catch (err) {
      setError('root', {
        message: err instanceof Error ? err.message : 'Failed to add role',
      })
    }
  })

  return (
    <div className="max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/roles" className="text-gray-400 hover:text-gray-600 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add Role</h1>
          <p className="text-gray-500 text-sm mt-0.5">Create a new system role</p>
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
          <div className="flex flex-col gap-1.5">
            <Label>Role Name *</Label>
            <Input
              placeholder="e.g. fleet"
              disabled={isSubmitting}
              aria-invalid={!!errors.name}
              {...register('name', {
                required: 'Role name is required',
                minLength: { value: 2, message: 'At least 2 characters' },
              })}
            />
            {errors.name && <p className="text-xs text-red-600">{errors.name.message}</p>}
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <SpinnerButton
            type="submit"
            isLoading={isSubmitting}
            label="Add Role"
            loadingLabel="Adding..."
          />
          <Link href="/admin/roles">
            <Button type="button" variant="secondary" disabled={isSubmitting}>
              Cancel
            </Button>
          </Link>
        </div>
      </form>
    </div>
  )
}
