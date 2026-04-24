export interface Device {
  id: number
  name: string
  status: string
  groupId: number
  lastUpdate: string
  phone: string
  model: string
  contact: string
  category: string
  disabled: boolean
  position: Position | null
}

export interface Position {
  id: number
  deviceId: number
  latitude: number
  longitude: number
  speed: number
  course: number
  deviceTime: string
  attributes: Record<string, unknown>
}

export interface Group {
  id: number
  name: string
}

export interface Trip {
  deviceId: number
  deviceName: string
  distance: number
  averageSpeed: number
  maxSpeed: number
  startLat: number
  startLon: number
  endLat: number
  endLon: number
  startTime: string
  endTime: string
  duration: number
  startAddress: string | null
  endAddress: string | null
}

export interface Stop {
  deviceId: number
  deviceName: string
  duration: number
  startTime: string
  endTime: string
  latitude: number
  longitude: number
  address: string | null
}

export interface Summary {
  deviceId: number
  deviceName: string
  distance: number
  averageSpeed: number
  maxSpeed: number
  spentFuel: number
  startTime: string
  endTime: string
}

export interface Violation {
  startTime: string
  endTime: string
  startLat: number
  startLng: number
  distance: number    // meters
  duration: number    // seconds
  maxSpeed: number    // km/h
  speedLimit: number  // km/h
  deviceName: string
}
