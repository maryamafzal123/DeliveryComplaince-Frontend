export interface AdminUser {
  id: number
  name: string
  email: string
  traccar_username: string | null
  traccar_id: string | null
  roles: { id: number; name: string }[]
  is_active: boolean
  created_at: string
}

export interface Vehicle {
  id: number
  type: string
  traccar_vehicle_id: string | null
  traccar_vehicle_name: string | null
  client_vehicle_no: string | null
  client_vehicle_id: string | null
  created_at: string
}

export interface Role {
  id: number
  name: string
}

export interface TraccarDevice {
  id: number
  name: string
  uniqueId: string
}

export interface DashboardStats {
  devices: object[]
  groups: object[]
  total_users: number
  total_vehicles: number
  total_roles: number
  total_deliveries: number
  total_dispatches: number
}

export interface UserFormData {
  name: string
  email: string
  password: string
  traccar_username: string
  traccar_password: string
  roles: number[]  // array of Group PKs
}

export interface VehicleFormData {
  type: string
  traccar_vehicle_id: string
  traccar_vehicle_name: string
  client_vehicle_no: string
  client_vehicle_id: string
}

export interface RoleFormData {
  name: string
}
