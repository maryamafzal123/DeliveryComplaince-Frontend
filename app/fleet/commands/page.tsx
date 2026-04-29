'use client'

import { useState, useEffect } from 'react'
import { getDevices } from '@/endpoints/fleet/dashboard'
import { apiClient } from '@/lib/http/client'
import { normalizeError } from '@/lib/http/errors'
import { FLEET_URLS } from '@/endpoints/urls/fleet'
import { Device } from '@/types/fleet'

interface Command {
  id: number
  type: string
  description: string
  attributes: Record<string, any>
}

interface CutoffStatus {
  deviceId: number
  deviceName: string
  currentStatus: number  // -1=unknown, 0=normal, 1=immobilized
  statusLabel: string
  availableCommands: Command[]
}

const statusConfig = {
  '-1': {
    label: 'Unknown',
    desc: 'Could not determine immobilizer status',
    bg: 'bg-gray-100',
    text: 'text-gray-600',
    border: 'border-gray-200',
    dot: 'bg-gray-400',
    icon: '❓',
  },
  '0': {
    label: 'Normal',
    desc: 'Engine can start — vehicle is operational',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
    icon: '✅',
  },
  '1': {
    label: 'Immobilized',
    desc: 'Engine is cut off — vehicle cannot start',
    bg: 'bg-red-50',
    text: 'text-red-700',
    border: 'border-red-200',
    dot: 'bg-red-500',
    icon: '🔒',
  },
}

export default function CommandsPage() {
  const [devices, setDevices] = useState<Device[]>([])
  const [deviceId, setDeviceId] = useState('')
  const [status, setStatus] = useState<CutoffStatus | null>(null)
  const [loadingStatus, setLoadingStatus] = useState(false)
  const [loadingCommand, setLoadingCommand] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [confirmCommand, setConfirmCommand] = useState<Command | null>(null)
  const [searched, setSearched] = useState(false)

  useEffect(() => {
    getDevices()
      .then((data: any) => setDevices(data.devices || []))
      .catch(() => {})
  }, [])

  const fetchStatus = async () => {
    if (!deviceId) {
      setError('Please select a vehicle')
      return
    }
    setLoadingStatus(true)
    setError('')
    setSuccessMsg('')
    setStatus(null)
    try {
      const { data } = await apiClient.get(FLEET_URLS.cutoffStatus, {
        params: { deviceId }
      })
      setStatus(data)
      setSearched(true)
    } catch (err) {
      setError(normalizeError(err))
    } finally {
      setLoadingStatus(false)
    }
  }

  const sendCommand = async (command: Command) => {
    setConfirmCommand(null)
    setLoadingCommand(true)
    setError('')
    setSuccessMsg('')
    try {
      const { data } = await apiClient.post(FLEET_URLS.cutoffTrigger, {
        deviceId: Number(deviceId),
        commandId: command.id,
      })
      setSuccessMsg(data.message || 'Command sent successfully.')
      // Refresh status after command
      await fetchStatus()
    } catch (err) {
      setError(normalizeError(err))
    } finally {
      setLoadingCommand(false)
    }
  }

  const currentStatusConf = status
    ? statusConfig[String(status.currentStatus) as keyof typeof statusConfig] || statusConfig['-1']
    : null

  const engineOffCmd = status?.availableCommands.find(c =>
    c.description === 'Teltonika Engine OFF'
  )
  const engineOnCmd = status?.availableCommands.find(c =>
    c.description === 'Teltonika Engine ON'
  )

  return (
    <div className="max-w-2xl mx-auto">

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-2 h-8 bg-red-500 rounded-full" />
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Engine Control</h1>
        </div>
        <p className="text-gray-400 text-sm ml-5">Remotely control vehicle engine immobilizer</p>
      </div>

      {/* Warning Banner */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 flex gap-3">
        <span className="text-2xl shrink-0">⚠️</span>
        <div>
          <p className="text-amber-800 font-semibold text-sm">Use with caution</p>
          <p className="text-amber-700 text-xs mt-0.5">
            Cutting engine on a moving vehicle is dangerous. Only use this feature when the vehicle is stationary or in an emergency situation.
          </p>
        </div>
      </div>

      {/* Vehicle Selector */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
            <span>⚠️</span> {error}
          </div>
        )}
        {successMsg && (
          <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
            <span>✅</span> {successMsg}
          </div>
        )}

        <div className="flex gap-4 items-end flex-wrap">
          <div className="flex flex-col gap-1.5 flex-1">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Select Vehicle
            </label>
            <select
              value={deviceId}
              onChange={(e) => {
                setDeviceId(e.target.value)
                setStatus(null)
                setSearched(false)
                setError('')
                setSuccessMsg('')
              }}
              className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 w-full"
            >
              <option value="">Select vehicle...</option>
              {devices.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>

          <button
            onClick={fetchStatus}
            disabled={loadingStatus || !deviceId}
            className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-all shadow-sm flex items-center gap-2"
          >
            {loadingStatus ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Checking...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                </svg>
                Check Status
              </>
            )}
          </button>
        </div>
      </div>

      {/* Status + Controls */}
      {searched && status && currentStatusConf && (
        <>
          {/* Current Status Card */}
          <div className={`rounded-2xl border p-6 mb-6 ${currentStatusConf.bg} ${currentStatusConf.border}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="text-4xl">{currentStatusConf.icon}</div>
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                    Current Status
                  </p>
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${currentStatusConf.dot} animate-pulse`} />
                    <p className={`text-xl font-black ${currentStatusConf.text}`}>
                      {currentStatusConf.label}
                    </p>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{currentStatusConf.desc}</p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs text-gray-400 mb-1">Vehicle</p>
                <p className="font-bold text-gray-900 text-sm">{status.deviceName}</p>
              </div>
            </div>
          </div>

          {/* Command Buttons */}
          {status.availableCommands.length === 0 ? (
            <div className="bg-gray-50 border border-gray-200 rounded-2xl p-8 text-center">
              <div className="text-4xl mb-3">🔧</div>
              <p className="font-semibold text-gray-700">No commands configured</p>
              <p className="text-gray-400 text-sm mt-1">
                Engine control commands are not set up for this vehicle in Traccar.
                Please contact your system administrator.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h3 className="font-bold text-gray-900 mb-2">Send Command</h3>
              <p className="text-xs text-gray-400 mb-6">
                Select an action to send to the vehicle. Commands are transmitted via the GPS device.
              </p>

              <div className="grid grid-cols-2 gap-4">
                {/* Cut Engine Button */}
                <button
                  onClick={() => engineOffCmd && setConfirmCommand(engineOffCmd)}
                  disabled={loadingCommand || !engineOffCmd || status.currentStatus === 1}
                  className="flex flex-col items-center gap-3 p-6 rounded-2xl border-2 border-red-200 bg-red-50 hover:bg-red-100 hover:border-red-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all group"
                >
                  <div className="w-14 h-14 bg-red-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-red-200">
                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5.636 5.636a9 9 0 1012.728 0M12 3v9" />
                    </svg>
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-red-700 text-sm">Cut Engine</p>
                    <p className="text-red-500 text-xs mt-0.5">Immobilize vehicle</p>
                  </div>
                  {status.currentStatus === 1 && (
                    <span className="text-xs text-red-400 bg-red-100 px-2 py-0.5 rounded-full">Already active</span>
                  )}
                </button>

                {/* Resume Engine Button */}
                <button
                  onClick={() => engineOnCmd && setConfirmCommand(engineOnCmd)}
                  disabled={loadingCommand || !engineOnCmd || status.currentStatus === 0}
                  className="flex flex-col items-center gap-3 p-6 rounded-2xl border-2 border-emerald-200 bg-emerald-50 hover:bg-emerald-100 hover:border-emerald-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all group"
                >
                  <div className="w-14 h-14 bg-emerald-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-emerald-200">
                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5.636 5.636a9 9 0 1012.728 0M12 3v9" />
                    </svg>
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-emerald-700 text-sm">Resume Engine</p>
                    <p className="text-emerald-500 text-xs mt-0.5">Restore vehicle operation</p>
                  </div>
                  {status.currentStatus === 0 && (
                    <span className="text-xs text-emerald-400 bg-emerald-100 px-2 py-0.5 rounded-full">Already active</span>
                  )}
                </button>
              </div>

              {loadingCommand && (
                <div className="mt-4 flex items-center justify-center gap-2 text-sm text-gray-500 bg-gray-50 rounded-xl py-3">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Sending command to vehicle...
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Confirmation Dialog */}
      {confirmCommand && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-sm w-full">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 ${
              confirmCommand.description.includes('OFF')
                ? 'bg-red-100'
                : 'bg-emerald-100'
            }`}>
              <svg
                className={`w-8 h-8 ${
                  confirmCommand.description.includes('OFF')
                    ? 'text-red-500'
                    : 'text-emerald-500'
                }`}
                fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
            </div>

            <h3 className="text-lg font-black text-gray-900 text-center mb-2">
              {confirmCommand.description.includes('OFF') ? 'Cut Engine?' : 'Resume Engine?'}
            </h3>

            <p className="text-gray-500 text-sm text-center mb-2">
              You are about to send <span className="font-semibold text-gray-700">"{confirmCommand.description}"</span> to:
            </p>
            <p className="text-center font-bold text-gray-900 mb-6">{status?.deviceName}</p>

            {confirmCommand.description.includes('OFF') && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-6 text-xs text-red-700 text-center">
                ⚠️ This will disable the vehicle engine immediately.
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setConfirmCommand(null)}
                className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => sendCommand(confirmCommand)}
                className={`flex-1 px-4 py-3 rounded-xl text-sm font-semibold text-white transition-colors ${
                  confirmCommand.description.includes('OFF')
                    ? 'bg-red-500 hover:bg-red-600'
                    : 'bg-emerald-500 hover:bg-emerald-600'
                }`}
              >
                Yes, Send Command
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
