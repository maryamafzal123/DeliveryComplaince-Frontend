'use client'
import { adminAPI } from '@/endpoints/admin'
import { AdminUser } from '@/types/admin'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function ListUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [restoringId, setRestoringId] = useState<string | null>(null)

  useEffect(() => {
    adminAPI.getUsers()
      .then(setUsers)
      .catch(() => setError('Failed to load users'))
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return
    setDeletingId(id)
    try {
      await adminAPI.deleteUser(id)
      // mark as deleted in state instead of removing
      setUsers((prev) => prev.map((u) =>
        u.id === id ? { ...u, deleted_at: new Date().toISOString() } : u
      ))
    } catch {
      setError('Failed to delete user')
    } finally {
      setDeletingId(null)
    }
  }

  const handleRestore = async (id: string) => {
    setRestoringId(id)
    try {
      await adminAPI.restoreUser(id)
      // mark as restored in state
      setUsers((prev) => prev.map((u) =>
        u.id === id ? { ...u, deleted_at: null } : u
      ))
    } catch {
      setError('Failed to restore user')
    } finally {
      setRestoringId(null)
    }
  }

  // Split into active and deleted
  const activeUsers = users.filter((u) => !u.deleted_at)
  const deletedUsers = users.filter((u) => u.deleted_at)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Users</h1>
          <p className="text-gray-500 text-sm mt-1">Manage system users</p>
        </div>
        <Link
          href="/admin/users/add"
          className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors"
        >
          + Add User
        </Link>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* ── Active Users ── */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden mb-8">
        {loading ? (
          <div className="p-12 text-center text-gray-400">Loading...</div>
        ) : activeUsers.length === 0 ? (
          <div className="p-12 text-center text-gray-400">No active users found.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Name</th>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Email</th>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Roles</th>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Traccar Username</th>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Status</th>
                <th className="text-right px-6 py-3 font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {activeUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">{user.name}</td>
                  <td className="px-6 py-4 text-gray-600">{user.email}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {user.roles.length > 0 ? user.roles.map((r) => (
                        <span key={r.id} className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                          {r.name}
                        </span>
                      )) : <span className="text-gray-400 text-xs">No roles</span>}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{user.traccar_username || '—'}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                      Active
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <Link
                      href={`/admin/users/${user.id}/edit`}
                      className="px-3 py-1.5 text-xs font-semibold text-blue-600 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(user.id)}
                      disabled={deletingId === user.id}
                      className="px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                    >
                      {deletingId === user.id ? 'Deleting...' : 'Delete'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Deleted Users ── */}
      {deletedUsers.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-700 mb-3">
            Deleted Users
            <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-600">
              {deletedUsers.length}
            </span>
          </h2>
          <div className="bg-white rounded-2xl border border-red-100 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-red-50 border-b border-red-100">
                <tr>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Name</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Email</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Roles</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Status</th>
                  <th className="text-right px-6 py-3 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-red-50">
                {deletedUsers.map((user) => (
                  <tr key={user.id} className="bg-red-50/30">
                    <td className="px-6 py-4 font-medium text-gray-400">{user.name}</td>
                    <td className="px-6 py-4 text-gray-400">{user.email}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {user.roles.length > 0 ? user.roles.map((r) => (
                          <span key={r.id} className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500">
                            {r.name}
                          </span>
                        )) : <span className="text-gray-300 text-xs">No roles</span>}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-500">
                        Deleted
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleRestore(user.id)}
                        disabled={restoringId === user.id}
                        className="px-3 py-1.5 text-xs font-semibold text-green-600 border border-green-300 rounded-lg hover:bg-green-50 transition-colors disabled:opacity-50"
                      >
                        {restoringId === user.id ? 'Restoring...' : 'Restore'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}