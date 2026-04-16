import type { RootState } from '@/lib/store'
import { createSlice } from '@reduxjs/toolkit'

export interface VehiclePosition {
  lat: number
  lng: number
  updatedAt: string
}

export interface TrackingState {
  vehicles: Record<string, VehiclePosition>
  isConnected: boolean
}

const initialState: TrackingState = {
  vehicles: {},
  isConnected: false,
}

const trackingSlice = createSlice({
  name: 'tracking',
  initialState,
  reducers: {
    // Intentionally empty stub. Populate in the client dashboard phase.
  },
})

export default trackingSlice.reducer

export const selectVehicles = (s: RootState): Record<string, VehiclePosition> =>
  s.tracking.vehicles
export const selectTrackingConnected = (s: RootState): boolean => s.tracking.isConnected