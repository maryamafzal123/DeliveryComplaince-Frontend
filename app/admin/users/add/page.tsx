'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { adminAPI } from '@/lib/api'
import { Role } from '@/types/admin'

export default function AddUserPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    traccar_username: '',
    traccar_password: '',
  })
  const [selectedRoles, setSelectedRoles] = useState<number[]>([])
  const [availableRoles, setAvailableRoles] = useState<Role[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    adminAPI.getRoles().then(setAvailableRoles).catch(() => {})
  }, [])

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const toggleRole = (id: number) => {
    setSelectedRoles((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    )
  }

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.password) {
      setError('Name, email and password are required')
      return
    }
    if (selectedRoles.length === 0) {
      setError('At least one role must be assigned')
      return
    }
    setLoading(true)
    setError('')
    try {
      await adminAPI.addUser({ ...form, roles: selectedRoles })
      router.push('/admin/users')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to add user')
    } finally {
      setLoading(false)
    }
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
          <h1 className="text-2xl font-bold text-gray-900">Add User</h1>
          <p className="text-gray-500 text-sm mt-0.5">Create a new system user</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
        {error && (
          <div className="mb-5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-4">
          <Input label="Name *" placeholder="Full name" value={form.name} onChange={handleChange('name')} disabled={loading} />
          <Input label="Email *" type="email" placeholder="Email address" value={form.email} onChange={handleChange('email')} disabled={loading} />
          <Input label="Password *" type="password" placeholder="Min. 8 characters" value={form.password} onChange={handleChange('password')} disabled={loading} />
          <Input label="Traccar Username" placeholder="Traccar account username (optional)" value={form.traccar_username} onChange={handleChange('traccar_username')} disabled={loading} />
          <Input label="Traccar Password" type="password" placeholder="Traccar account password (optional)" value={form.traccar_password} onChange={handleChange('traccar_password')} disabled={loading} />

          {/* Roles — checkboxes loaded from backend */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Roles * <span className="text-gray-400 font-normal">(select at least one)</span></label>
            {availableRoles.length === 0 ? (
              <p className="text-sm text-gray-400">Loading roles...</p>
            ) : (
              <div className="flex flex-wrap gap-2 mt-1">
                {availableRoles.map((role) => (
                  <label key={role.id} className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer transition-colors text-sm ${
                    selectedRoles.includes(role.id)
                      ? 'bg-blue-50 border-blue-400 text-blue-700 font-medium'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}>
                    <input
                      type="checkbox"
                      className="accent-blue-600"
                      checked={selectedRoles.includes(role.id)}
                      onChange={() => toggleRole(role.id)}
                      disabled={loading}
                    />
                    {role.name}
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <Button onClick={handleSubmit} loading={loading}>Add User</Button>
          <Link href="/admin/users">
            <Button variant="secondary" disabled={loading}>Cancel</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
