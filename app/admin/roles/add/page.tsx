'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { adminAPI } from '@/lib/api'

export default function AddRolePage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const handleSubmit = async () => {
    if (!form.name) {
      setError('Role name is required')
      return
    }
    setLoading(true)
    setError('')
    try {
      await adminAPI.addRole(form)
      router.push('/admin/roles')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to add role')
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
          <h1 className="text-2xl font-bold text-gray-900">Add Role</h1>
          <p className="text-gray-500 text-sm mt-0.5">Create a new system role</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
        {error && (
          <div className="mb-5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-4">
          <Input label="Role Name *" placeholder="e.g. fleet" value={form.name} onChange={handleChange('name')} disabled={loading} />
        </div>

        <div className="mt-6 flex gap-3">
          <Button onClick={handleSubmit} loading={loading}>Add Role</Button>
          <Link href="/admin/roles">
            <Button variant="secondary" disabled={loading}>Cancel</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
