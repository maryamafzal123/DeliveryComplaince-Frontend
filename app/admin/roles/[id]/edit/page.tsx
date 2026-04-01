'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { adminAPI } from '@/lib/api'

export default function EditRolePage() {
  const router = useRouter()
  const params = useParams()
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    adminAPI.getRoleById(Number(params.id))
      .then((role) => setName(role.name))
      .catch(() => setError('Failed to load role'))
      .finally(() => setFetching(false))
  }, [params.id])

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError('Role name is required')
      return
    }
    setLoading(true)
    setError('')
    try {
      await adminAPI.updateRole(Number(params.id), { name })
      router.push('/admin/roles')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update role')
    } finally {
      setLoading(false)
    }
  }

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

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
        {error && (
          <div className="mb-5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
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
              <Input
                label="Role Name *"
                placeholder="e.g. fleet"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="mt-6 flex gap-3">
              <Button onClick={handleSubmit} loading={loading}>Save Changes</Button>
              <Link href="/admin/roles">
                <Button variant="secondary" disabled={loading}>Cancel</Button>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
