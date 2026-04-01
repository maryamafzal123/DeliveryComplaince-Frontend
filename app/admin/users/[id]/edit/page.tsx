'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { adminAPI } from '@/lib/api'
import { Role } from '@/types/admin'

export default function EditUserPage({ params }: { params: { id: string } }) {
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
  const [loading, setLoading] = useState(false)
  const [fetchLoading, setFetchLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      adminAPI.getUser(Number(params.id)),
      adminAPI.getRoles(),
    ])
      .then(([user, roles]) => {
        setForm({
          name: user.name,
          email: user.email,
          password: '',
          traccar_username: user.traccar_username || '',
          traccar_password: '',
        })
        setSelectedRoles(user.roles.map((r) => r.id))
        setAvailableRoles(roles)
      })
      .catch(() => setError('Failed to load user'))
      .finally(() => setFetchLoading(false))
  }, [params.id])

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const toggleRole = (id: number) => {
    setSelectedRoles((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    )
  }

  const handleSubmit = async () => {
    if (!form.name || !form.email) {
      setError('Name and email are required')
      return
    }
    if (selectedRoles.length === 0) {
      setError('At least one role must be assigned')
      return
    }
    setLoading(true)
    setError('')
    try {
      const payload: Record<string, unknown> = {
        name: form.name,
        email: form.email,
        roles: selectedRoles,
        traccar_username: form.traccar_username,
      }
      // Only send password if it was entered
      if (form.password) payload.password = form.password
      if (form.traccar_password) payload.traccar_password = form.traccar_password

      await adminAPI.updateUser(Number(params.id), payload)
      router.push('/admin/users')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update user')
    } finally {
      setLoading(false)
    }
  }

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

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
        {error && (
          <div className="mb-5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-4">
          <Input label="Name *" placeholder="Full name" value={form.name} onChange={handleChange('name')} disabled={loading} />
          <Input label="Email *" type="email" placeholder="Email address" value={form.email} onChange={handleChange('email')} disabled={loading} />
          <Input label="New Password" type="password" placeholder="Leave blank to keep current password" value={form.password} onChange={handleChange('password')} disabled={loading} />
          <Input label="Traccar Username" placeholder="Traccar account username" value={form.traccar_username} onChange={handleChange('traccar_username')} disabled={loading} />
          <Input label="New Traccar Password" type="password" placeholder="Leave blank to keep current" value={form.traccar_password} onChange={handleChange('traccar_password')} disabled={loading} />

          {/* Roles checkboxes */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Roles * <span className="text-gray-400 font-normal">(select at least one)</span></label>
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
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <Button onClick={handleSubmit} loading={loading}>Save Changes</Button>
          <Link href="/admin/users">
            <Button variant="secondary" disabled={loading}>Cancel</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}

