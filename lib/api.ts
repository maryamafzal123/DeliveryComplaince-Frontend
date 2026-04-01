// All API calls to Django backend

import { LoginCredentials, LoginResponse, ForgotPasswordData, ResetPasswordData } from '@/types/auth'
import {
  AdminUser, Vehicle, Role, TraccarDevice, DashboardStats,
  UserFormData, VehicleFormData, RoleFormData
} from '@/types/admin'

const API_URL = process.env.NEXT_PUBLIC_API_URL

export const authAPI = {

  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    const response = await fetch(`${API_URL}/users/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    })
    const data = await response.json()
    if (!response.ok) {
      throw new Error(data.error || 'Login failed')
    }
    return data
  },

  logout: async (refreshToken: string): Promise<void> => {
    const accessToken = localStorage.getItem('access_token')
    await fetch(`${API_URL}/users/logout/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`
      },
      body: JSON.stringify({ refresh: refreshToken })
    })
  },

  forgotPassword: async (data: ForgotPasswordData): Promise<void> => {
    const response = await fetch(`${API_URL}/users/forgot-password/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Request failed')
    }
  },

  resetPassword: async (data: ResetPasswordData): Promise<void> => {
    const response = await fetch(`${API_URL}/users/reset-password/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Reset failed')
    }
  }
}

// Helper to build auth headers
const authHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${localStorage.getItem('access_token')}`
})

// Base URL for all admin API endpoints
const ADMIN = () => `${API_URL}/api/v1/admin`

export const adminAPI = {

  // --- Stats ---
  getStats: async (): Promise<DashboardStats> => {
    const response = await fetch(`${ADMIN()}/dashboard/stats/`, {
      headers: authHeaders()
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || 'Failed to load stats')
    return data
  },

  // --- Users ---
  getUsers: async (): Promise<AdminUser[]> => {
    const response = await fetch(`${ADMIN()}/users/`, {
      headers: authHeaders()
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || 'Failed to load users')
    return data
  },

  getUser: async (id: number): Promise<AdminUser> => {
    const response = await fetch(`${ADMIN()}/users/${id}/`, {
      headers: authHeaders()
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || 'Failed to load user')
    return data
  },

  addUser: async (data: UserFormData): Promise<AdminUser> => {
    const response = await fetch(`${ADMIN()}/users/`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data)
    })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || 'Failed to add user')
    return result
  },

  updateUser: async (id: number, data: Partial<UserFormData>): Promise<AdminUser> => {
    const response = await fetch(`${ADMIN()}/users/${id}/`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data)
    })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || 'Failed to update user')
    return result
  },

  deleteUser: async (id: number): Promise<void> => {
    const response = await fetch(`${ADMIN()}/users/${id}/`, {
      method: 'DELETE',
      headers: authHeaders()
    })
    if (!response.ok) {
      const data = await response.json()
      throw new Error(data.error || 'Failed to delete user')
    }
  },

  // --- Vehicles ---
  getVehicles: async (): Promise<Vehicle[]> => {
    const response = await fetch(`${ADMIN()}/vehicles/`, {
      headers: authHeaders()
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || 'Failed to load vehicles')
    return data
  },

  getVehicle: async (id: number): Promise<Vehicle> => {
    const response = await fetch(`${ADMIN()}/vehicles/${id}/`, {
      headers: authHeaders()
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || 'Failed to load vehicle')
    return data
  },

  addVehicle: async (data: VehicleFormData): Promise<Vehicle> => {
    const response = await fetch(`${ADMIN()}/vehicles/`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data)
    })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || 'Failed to add vehicle')
    return result
  },

  updateVehicle: async (id: number, data: Partial<VehicleFormData>): Promise<Vehicle> => {
    const response = await fetch(`${ADMIN()}/vehicles/${id}/`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data)
    })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || 'Failed to update vehicle')
    return result
  },

  deleteVehicle: async (id: number): Promise<void> => {
    const response = await fetch(`${ADMIN()}/vehicles/${id}/`, {
      method: 'DELETE',
      headers: authHeaders()
    })
    if (!response.ok) {
      const data = await response.json()
      throw new Error(data.error || 'Failed to delete vehicle')
    }
  },

  // --- Traccar Devices (dropdown when adding/editing a vehicle) ---
  getTraccarDevices: async (): Promise<TraccarDevice[]> => {
    const response = await fetch(`${ADMIN()}/vehicles/traccar-devices/`, {
      headers: authHeaders()
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || 'Failed to load devices')
    return data
  },

  // --- Roles ---
  getRoles: async (): Promise<Role[]> => {
    const response = await fetch(`${ADMIN()}/roles/`, {
      headers: authHeaders()
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || 'Failed to load roles')
    return data
  },

  getRoleById: async (id: number): Promise<Role> => {
    const response = await fetch(`${ADMIN()}/roles/${id}/`, {
      headers: authHeaders()
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || 'Failed to load role')
    return data
  },

  addRole: async (data: RoleFormData): Promise<Role> => {
    const response = await fetch(`${ADMIN()}/roles/`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data)
    })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || 'Failed to add role')
    return result
  },

  updateRole: async (id: number, data: RoleFormData): Promise<Role> => {
    const response = await fetch(`${ADMIN()}/roles/${id}/`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data)
    })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || 'Failed to update role')
    return result
  },
}