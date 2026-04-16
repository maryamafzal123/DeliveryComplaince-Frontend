'use client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/label'
import { SpinnerButton } from '@/components/uiUtils/SpinnerButton'
import { adminAPI } from '@/endpoints/admin'
import type { RoleFormData } from '@/types/admin'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'

export default function EditRolePage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const [fetching, setFetching] = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RoleFormData>({ defaultValues: { name: '' } })

  useEffect(() => {
    if (!params?.id) return
    adminAPI
      .getRoleById(params.id)
      .then((role) => reset({ name: role.name }))
      .catch(() => setFetchError('Failed to load role'))
      .finally(() => setFetching(false))
  }, [params?.id, reset])

  const onSubmit = handleSubmit(async (values) => {
    if (!params?.id) return
    try {
      await adminAPI.updateRole(params.id, values)
      router.push('/admin/roles')
    } catch (err) {
      setError('root', {
        message: err instanceof Error ? err.message : 'Failed to update role',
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
          <h1 className="text-2xl font-bold text-gray-900">Edit Role</h1>
          <p className="text-gray-500 text-sm mt-0.5">Update role name</p>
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

        {fetching ? (
          <div className="flex items-center justify-center py-10">
            <svg className="animate-spin w-6 h-6 text-purple-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
          </div>
        ) : (
          <>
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
                label="Save Changes"
                loadingLabel="Saving..."
              />
              <Link href="/admin/roles">
                <Button type="button" variant="secondary" disabled={isSubmitting}>
                  Cancel
                </Button>
              </Link>
            </div>
          </>
        )}
      </form>
    </div>
  )
}